import { normalizeHost } from './hosts';

export const ID_PREFIX = 'twiggy:';
export const SCRIPT_FILE = 'content-scripts/branches.js';
export const STYLE_FILE = 'content-scripts/branches.css';

interface Script {
  id: string;
  matches: string[];
  js: string[];
  css: string[];
  runAt: 'document_idle';
  persistAcrossSessions: true;
}

export interface RegistryApi {
  permissions: {
    getAll(): Promise<{ origins?: string[] }>;
  };
  scripting: {
    getRegisteredContentScripts(): Promise<{ id: string }[]>;
    registerContentScripts(scripts: Script[]): Promise<void>;
    unregisterContentScripts(filter: { ids: string[] }): Promise<void>;
  };
}

// A granted origin that is exactly one normalised host pattern, else null. Anything broader
// (https://*/*, *://*/*, a wildcard host) is never a host Twiggy registers for.
export function hostPattern(origin: string): string | null {
  const match = /^https:\/\/([^/]+)\/\*$/.exec(origin);
  const host = match?.[1];
  if (host === undefined) return null;
  const result = normalizeHost(host);
  return result.ok && result.pattern === origin ? origin : null;
}

export function grantedHosts(origins: readonly string[]): string[] {
  return [...new Set(origins.map(hostPattern).filter((pattern): pattern is string => pattern !== null))];
}

export function hasBroadGrant(origins: readonly string[]): boolean {
  return origins.some(
    (origin) => origin === 'https://*/*' || origin === '*://*/*' || origin === '<all_urls>',
  );
}

export async function reconcile(api: RegistryApi): Promise<void> {
  const { origins = [] } = await api.permissions.getAll();
  const wanted = new Set(grantedHosts(origins).map((pattern) => `${ID_PREFIX}${pattern}`));
  const existing = new Set((await api.scripting.getRegisteredContentScripts()).map((script) => script.id));

  const toRegister = [...wanted].filter((id) => !existing.has(id));
  const toUnregister = [...existing].filter((id) => id.startsWith(ID_PREFIX) && !wanted.has(id));

  // Revoke first, and independently of the register step, so stale access never outlives a failure.
  let failure: unknown;
  if (toUnregister.length > 0) {
    try {
      await api.scripting.unregisterContentScripts({ ids: toUnregister });
    } catch (error) {
      failure = error;
    }
  }
  if (toRegister.length > 0) {
    try {
      await api.scripting.registerContentScripts(
        toRegister.map((id) => ({
          id,
          matches: [id.slice(ID_PREFIX.length)],
          js: [SCRIPT_FILE],
          css: [STYLE_FILE],
          runAt: 'document_idle' as const,
          persistAcrossSessions: true as const,
        })),
      );
    } catch (error) {
      failure ??= error;
    }
  }
  if (failure !== undefined) throw failure;
}
