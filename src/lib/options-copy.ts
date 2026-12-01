// Strings for the options page only. They live here, not in copy.ts, because the content
// script ships copy.ts and must stay free of host names.
export const OPTIONS_COPY = {
  title: 'GitHub Enterprise hosts',
  intro:
    'Twiggy reads branches on github.com. Add a GitHub Enterprise Server host to use it there too.',
  hostLabel: 'Host',
  placeholder: 'ghe.example.com',
  add: 'Add host',
  remove: 'Remove',
  removeLabel: (pattern: string) => `Remove ${pattern}`,
  registered: 'Registered',
  pending: 'Granted — reload the page to activate',
  empty: 'No Enterprise host has been granted yet.',
  broad: 'Twiggy has access to all sites, which it does not use. Remove it and grant hosts one by one.',
  removeBroad: 'Remove access to all sites',
  reload: 'Reload open tabs',
  reloaded: (n: number) => `Reloaded ${n === 1 ? '1 tab' : `${n} tabs`}.`,
  added: (pattern: string) => `Added ${pattern}. Reload the open tabs to activate it.`,
  failed:
    'The browser granted the host but the content script was not registered. Reload the extension and try again.',
  declined: 'The browser did not grant that host.',
  reasons: {
    empty: 'Enter a host.',
    wildcard: 'Wildcards are not supported. Enter one host.',
    insecure: 'Use https.',
    builtin: 'github.com is already covered.',
    invalid: 'That is not a host name.',
  },
} as const;
