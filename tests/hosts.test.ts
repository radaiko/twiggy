// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { normalizeHost } from '../src/lib/hosts';

describe('normalizeHost', () => {
  // @req REQ-HA-2
  it('accepts a plain host and normalises it', () => {
    expect(normalizeHost('ghe.example.com')).toEqual({ ok: true, pattern: 'https://ghe.example.com/*' });
  });

  // @req REQ-HA-2
  it('drops whitespace, scheme, path and query and lower-cases the host', () => {
    expect(normalizeHost('  https://ghe.example.com  ')).toEqual({ ok: true, pattern: 'https://ghe.example.com/*' });
    expect(normalizeHost('https://GHE.Example.com/a/b?x=1')).toEqual({ ok: true, pattern: 'https://ghe.example.com/*' });
  });

  // @req REQ-HA-2
  it('accepts a port and drops it, because a match pattern carries none', () => {
    expect(normalizeHost('ghe.example.com:8443')).toEqual({ ok: true, pattern: 'https://ghe.example.com/*' });
    expect(normalizeHost('https://ghe.example.com:8443/x')).toEqual({
      ok: true,
      pattern: 'https://ghe.example.com/*',
    });
  });

  // @req REQ-HA-2
  it('accepts a single-label host', () => {
    expect(normalizeHost('localhost')).toEqual({ ok: true, pattern: 'https://localhost/*' });
    expect(normalizeHost('github')).toEqual({ ok: true, pattern: 'https://github/*' });
  });

  // @req REQ-HA-2
  it('rejects every other input with its reason', () => {
    const rejected: Array<[string, string]> = [
      ['', 'empty'],
      ['   ', 'empty'],
      ['*', 'wildcard'],
      ['*.example.com', 'wildcard'],
      ['http://ghe.example.com', 'insecure'],
      ['https://user:pass@ghe.example.com', 'invalid'],
      ['github.com', 'builtin'],
      ['www.github.com', 'builtin'],
      ['https://www.github.com/x', 'builtin'],
      ['not a host', 'invalid'],
    ];
    for (const [input, reason] of rejected) {
      expect(normalizeHost(input)).toEqual({ ok: false, reason });
    }
  });
});
