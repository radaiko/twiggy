// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { addHost, listHosts, removeBroad, removeHost } from '../src/lib/host-settings';
import type { SettingsApi } from '../src/lib/host-settings';

interface FakeScript {
  id: string;
  matches: string[];
  js: string[];
  css: string[];
  runAt: 'document_idle';
  persistAcrossSessions: true;
}

function fakeApi(granted: string[], { decline = false } = {}) {
  const origins = new Set(granted);
  const scripts: FakeScript[] = [];
  const calls: string[] = [];

  const api: SettingsApi = {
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
        return scripts.map((script) => ({ id: script.id }));
      },
      async registerContentScripts(next) {
        calls.push(`register ${next.map((script) => script.id).join(',')}`);
        scripts.push(...next);
      },
      async unregisterContentScripts({ ids }) {
        calls.push(`unregister ${ids.join(',')}`);
        for (const id of ids) {
          const index = scripts.findIndex((script) => script.id === id);
          if (index !== -1) scripts.splice(index, 1);
        }
      },
    },
  };

  return { api, calls, origins, scripts };
}

const GHE = 'https://ghe.example.com/*';

describe('listHosts', () => {
  // @req REQ-HA-5
  it('reports each granted host with its registration state', async () => {
    const { api } = fakeApi([GHE, 'https://other.example.com/*', 'https://*/*']);
    await addHost(api, 'ghe.example.com');

    const list = await listHosts(api);
    expect(list.hosts).toEqual([
      { pattern: GHE, registered: true },
      { pattern: 'https://other.example.com/*', registered: true },
    ]);
    expect(list.broad).toBe(true);
  });

  // @req REQ-HA-5
  it('shows a granted host that has no registration yet', async () => {
    const { api } = fakeApi(['https://other.example.com/*']);
    expect(await listHosts(api)).toEqual({
      hosts: [{ pattern: 'https://other.example.com/*', registered: false }],
      broad: false,
    });
  });
});

describe('addHost', () => {
  // @req REQ-HA-5, REQ-HA-4
  it('requests exactly one normalised pattern and registers it', async () => {
    const { api, calls, scripts } = fakeApi([]);
    const result = await addHost(api, 'ghe.example.com:8443');

    expect(result).toEqual({ ok: true, pattern: GHE });
    expect(calls).toEqual([`request ${GHE}`, `register twiggy:${GHE}`]);
    expect(scripts).toHaveLength(1);
  });

  // @req REQ-HA-5
  it('asks the browser for nothing when the input is not a host', async () => {
    const { api, calls } = fakeApi([]);
    expect(await addHost(api, 'http://ghe.example.com')).toEqual({ ok: false, reason: 'insecure' });
    expect(calls).toEqual([]);
  });

  // @req REQ-HA-5
  it('reports a declined request without registering', async () => {
    const { api, scripts } = fakeApi([], { decline: true });
    expect(await addHost(api, 'ghe.example.com')).toEqual({ ok: false, reason: 'declined' });
    expect(scripts).toEqual([]);
  });
});

describe('removeHost and removeBroad', () => {
  // @req REQ-HA-5
  it('removes the permission and its registration', async () => {
    const { api, origins, scripts } = fakeApi([]);
    await addHost(api, 'ghe.example.com');

    await removeHost(api, GHE);

    expect(origins.has(GHE)).toBe(false);
    expect(scripts).toEqual([]);
  });

  // @req REQ-HA-5
  it('removes broad access and keeps the hosts', async () => {
    const { api, origins, scripts } = fakeApi(['https://*/*']);
    await addHost(api, 'ghe.example.com');

    await removeBroad(api);

    expect(origins.has('https://*/*')).toBe(false);
    expect(origins.has(GHE)).toBe(true);
    expect(scripts.map((script) => script.id)).toEqual([`twiggy:${GHE}`]);
  });
});
