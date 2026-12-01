// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';

import { OPTIONS_COPY as COPY } from '../src/lib/options-copy';
import { mountOptionsPage } from '../src/ui/options-page';
import type { OptionsApi } from '../src/ui/options-page';

const GHE = 'https://ghe.example.com/*';
const html = readFileSync(join(__dirname, '..', 'src', 'entrypoints', 'options', 'index.html'), 'utf8');

function page(): void {
  document.documentElement.innerHTML = html
    .replace(/<!doctype[^>]*>/i, '')
    .replace(/<script[\s\S]*?<\/script>/g, '');
}

interface FakeScript {
  id: string;
}

function fakeApi(granted: string[], { decline = false, tabs = [] as { id: number; url: string }[] } = {}) {
  const origins = new Set(granted);
  const scripts: FakeScript[] = [];
  const calls: string[] = [];
  const reloaded: number[] = [];

  const api: OptionsApi = {
    permissions: {
      async getAll() {
        return { origins: [...origins] };
      },
      async request({ origins: asked }) {
        calls.push(`request ${asked.join(',')}`);
        if (decline) return false;
        for (const origin of asked) origins.add(origin);
        return true;
      },
      async remove({ origins: asked }) {
        calls.push(`remove ${asked.join(',')}`);
        for (const origin of asked) origins.delete(origin);
        return true;
      },
    },
    scripting: {
      async getRegisteredContentScripts() {
        return scripts.map((script) => ({ ...script }));
      },
      async registerContentScripts(next) {
        scripts.push(...next);
      },
      async unregisterContentScripts({ ids }) {
        for (const id of ids) {
          const index = scripts.findIndex((script) => script.id === id);
          if (index !== -1) scripts.splice(index, 1);
        }
      },
    },
    tabs: {
      async query() {
        return tabs;
      },
      async reload(id) {
        reloaded.push(id);
      },
    },
  };

  return { api, calls, scripts, reloaded };
}

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

function submit(value: string): void {
  const input = document.querySelector<HTMLInputElement>('#host')!;
  input.value = value;
  document
    .querySelector('form#add')!
    .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

const text = (selector: string): string =>
  document.querySelector(selector)?.textContent ?? '';

beforeEach(() => {
  document.documentElement.innerHTML = '<head></head><body></body>';
  page();
});

describe('options page', () => {
  // @req REQ-HA-5
  it('starts empty and hides the broad-access notice', async () => {
    const { api } = fakeApi([]);
    await mountOptionsPage(document, api);

    expect(text('#heading')).toBe(COPY.title);
    expect(text('#empty')).toBe(COPY.empty);
    expect(document.querySelector<HTMLElement>('#empty')?.hidden).toBe(false);
    expect(document.querySelector<HTMLElement>('#broad')?.hidden).toBe(true);
    expect(document.querySelector<HTMLElement>('#reload')?.hidden).toBe(true);
    expect(document.querySelectorAll('#hosts li')).toHaveLength(0);
  });

  // @req REQ-HA-5
  it('adds a host, reports it registered and offers to reload', async () => {
    const { api, scripts } = fakeApi([]);
    await mountOptionsPage(document, api);

    submit('ghe.example.com');
    await flush();
    await flush();

    expect(text('#message')).toBe(COPY.added(GHE));
    expect(text('#hosts li')).toContain(GHE);
    expect(text('#hosts li')).toContain(COPY.registered);
    expect(document.querySelector<HTMLElement>('#empty')?.hidden).toBe(true);
    expect(document.querySelector<HTMLElement>('#reload')?.hidden).toBe(false);
    expect(scripts.map((script) => script.id)).toEqual([`twiggy:${GHE}`]);
  });

  // @req REQ-HA-5
  it('reports a declined request and lists nothing', async () => {
    const { api } = fakeApi([], { decline: true });
    await mountOptionsPage(document, api);

    submit('ghe.example.com');
    await flush();
    await flush();

    expect(text('#message')).toBe(COPY.declined);
    expect(document.querySelectorAll('#hosts li')).toHaveLength(0);
  });

  // @req REQ-HA-5
  it('refuses a non-https host without asking the browser', async () => {
    const { api, calls } = fakeApi([]);
    await mountOptionsPage(document, api);

    submit('http://ghe.example.com');
    await flush();

    expect(text('#message')).toBe(COPY.reasons.insecure);
    expect(calls).toEqual([]);
  });

  // @req REQ-HA-5
  it('names broad access and removes it', async () => {
    const { api, calls } = fakeApi(['https://*/*']);
    await mountOptionsPage(document, api);

    expect(document.querySelector<HTMLElement>('#broad')?.hidden).toBe(false);
    expect(text('#broad-text')).toBe(COPY.broad);

    document.querySelector<HTMLButtonElement>('#broad-remove')!.click();
    await flush();
    await flush();

    expect(document.querySelector<HTMLElement>('#broad')?.hidden).toBe(true);
    expect(calls).toContain('remove https://*/*');
  });

  // @req REQ-HA-5
  it('reloads only tabs on granted hosts', async () => {
    const { api, reloaded } = fakeApi([], {
      tabs: [
        { id: 1, url: 'https://ghe.example.com/acme/repo/branches' },
        { id: 2, url: 'https://example.org/' },
        { id: 3, url: 'https://ghe.example.com/acme/repo/branches/all' },
      ],
    });
    await mountOptionsPage(document, api);

    submit('ghe.example.com');
    await flush();
    await flush();
    document.querySelector<HTMLButtonElement>('#reload')!.click();
    await flush();
    await flush();

    expect(reloaded).toEqual([1, 3]);
    expect(text('#message')).toBe(COPY.reloaded(2));
  });
});
