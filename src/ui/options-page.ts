import { OPTIONS_COPY as COPY } from '../lib/options-copy';
import { addHost, listHosts, removeBroad, removeHost } from '../lib/host-settings';
import type { SettingsApi } from '../lib/host-settings';

// The options page's DOM, separated from the entrypoint so it can be exercised against a
// fake browser API in jsdom.
export type OptionsApi = SettingsApi & {
  tabs: {
    query(query: Record<string, never>): Promise<{ id?: number; url?: string }[]>;
    reload(tabId: number): Promise<void>;
  };
};

function el<T extends HTMLElement>(doc: Document, id: string): T {
  const node = doc.getElementById(id);
  if (node === null) throw new Error(`missing #${id}`);
  return node as T;
}

export async function mountOptionsPage(doc: Document, api: OptionsApi): Promise<void> {
  const list = el<HTMLUListElement>(doc, 'hosts');
  const message = el(doc, 'message');
  const broad = el(doc, 'broad');
  const empty = el(doc, 'empty');
  const reload = el<HTMLButtonElement>(doc, 'reload');
  const input = el<HTMLInputElement>(doc, 'host');

  el(doc, 'heading').textContent = COPY.title;
  el(doc, 'intro').textContent = COPY.intro;
  el(doc, 'host-label').textContent = COPY.hostLabel;
  input.placeholder = COPY.placeholder;
  el(doc, 'add-button').textContent = COPY.add;
  el(doc, 'broad-text').textContent = COPY.broad;
  el(doc, 'broad-remove').textContent = COPY.removeBroad;
  empty.textContent = COPY.empty;
  reload.textContent = COPY.reload;

  // Only hosts with a registered content script are worth reloading.
  let reloadable: string[] = [];

  const say = (text: string): void => {
    message.textContent = text;
  };

  const row = (pattern: string, registered: boolean): HTMLLIElement => {
    const item = doc.createElement('li');
    const name = doc.createElement('code');
    name.textContent = pattern;
    const status = doc.createElement('span');
    status.className = registered ? 'status ok' : 'status pending';
    status.textContent = registered ? COPY.registered : COPY.pending;
    const remove = doc.createElement('button');
    remove.type = 'button';
    remove.textContent = COPY.remove;
    remove.setAttribute('aria-label', COPY.removeLabel(pattern));
    remove.addEventListener('click', () => {
      void removeHost(api, pattern).then(render);
    });
    item.append(name, status, remove);
    return item;
  };

  async function render(): Promise<void> {
    const { hosts, broad: broadGrant } = await listHosts(api);
    list.replaceChildren(...hosts.map((host) => row(host.pattern, host.registered)));
    empty.hidden = hosts.length > 0;
    broad.hidden = !broadGrant;
    reloadable = hosts.filter((host) => host.registered).map((host) => host.pattern);
    reload.hidden = reloadable.length === 0;
  }

  el<HTMLFormElement>(doc, 'add').addEventListener('submit', (event) => {
    event.preventDefault();
    void addHost(api, input.value).then(async (result) => {
      if (result.ok) {
        input.value = '';
        say(COPY.added(result.pattern));
        await render();
        return;
      }
      say(
        result.reason === 'declined' || result.reason === 'failed'
          ? COPY[result.reason]
          : COPY.reasons[result.reason],
      );
    });
  });

  el(doc, 'broad-remove').addEventListener('click', () => {
    void removeBroad(api).then(async () => {
      say('');
      await render();
    });
  });

  reload.addEventListener('click', () => {
    const allowed = new Set(reloadable.map((pattern) => new URL(pattern.replace('/*', '')).hostname));
    void (async () => {
      const tabs = await api.tabs.query({});
      let count = 0;
      for (const tab of tabs) {
        if (tab.id === undefined || tab.url === undefined) continue;
        let host = '';
        try {
          host = new URL(tab.url).hostname;
        } catch {
          continue;
        }
        if (!allowed.has(host)) continue;
        await api.tabs.reload(tab.id);
        count += 1;
      }
      say(COPY.reloaded(count));
    })();
  });

  await render();
}
