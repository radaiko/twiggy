import { normalizeHost } from './hosts';
import { ID_PREFIX, grantedHosts, hasBroadGrant, reconcile } from './host-registry';
import type { RegistryApi } from './host-registry';

// The options page is the only surface with a user gesture, so it is where the permission
// request lives. This module keeps that logic out of the DOM and testable.
export type SettingsApi = Omit<RegistryApi, 'permissions'> & {
  permissions: RegistryApi['permissions'] & {
    request(permissions: { origins: string[] }): Promise<boolean>;
    remove(permissions: { origins: string[] }): Promise<boolean>;
  };
};

export type HostRow = { pattern: string; registered: boolean };

export type HostList = { hosts: HostRow[]; broad: boolean };

export async function listHosts(api: SettingsApi): Promise<HostList> {
  const { origins = [] } = await api.permissions.getAll();
  const registered = new Set((await api.scripting.getRegisteredContentScripts()).map((script) => script.id));
  return {
    hosts: grantedHosts(origins).map((pattern) => ({
      pattern,
      registered: registered.has(`${ID_PREFIX}${pattern}`),
    })),
    broad: hasBroadGrant(origins),
  };
}

export type AddResult =
  | { ok: true; pattern: string }
  | { ok: false; reason: 'empty' | 'wildcard' | 'insecure' | 'builtin' | 'invalid' | 'declined' | 'failed' };

export async function addHost(api: SettingsApi, input: string): Promise<AddResult> {
  const normalised = normalizeHost(input);
  if (!normalised.ok) return { ok: false, reason: normalised.reason };

  const granted = await api.permissions.request({ origins: [normalised.pattern] });
  if (!granted) return { ok: false, reason: 'declined' };

  try {
    await reconcile(api);
  } catch {
    // The permission is granted; the page reports the missing registration per host.
    return { ok: false, reason: 'failed' };
  }
  return { ok: true, pattern: normalised.pattern };
}

// Removing a host must take its registration with it, even if the removal call is a no-op.
export async function removeHost(api: SettingsApi, pattern: string): Promise<void> {
  await api.permissions.remove({ origins: [pattern] });
  await reconcile(api);
}

export async function removeBroad(api: SettingsApi): Promise<void> {
  for (const origin of ['https://*/*', '*://*/*']) {
    await api.permissions.remove({ origins: [origin] });
  }
  await reconcile(api);
}
