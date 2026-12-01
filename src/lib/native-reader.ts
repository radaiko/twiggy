import { isBranchesPath } from './route';

// Selectors observed on GitHub's branches pages (docs/research/github-branches-markup.md).
// Results region and toolbar position — A11.
const RESULTS_REGION = 'section[aria-label="Branches"][data-hpc]';
const NATIVE_SEARCH = 'search';
const PAGE_TITLE = 'h1.prc-PageHeader-Title-p0Mgh';
// Native view tabs and committed search query — A2.
const VIEW_TAB = 'a[aria-current="page"][href*="/branches"]';
const SEARCH_INPUT = 'input[placeholder="Search branches..."]';
// Titles A8 and A11 actually observed; only the overview page needs a title.
const VIEW_TITLES: Record<string, BranchView> = {
  'All branches': 'all',
  'Branches': 'overview',
};
// Scope key separator (design.md decision 3); cannot occur in a view name.
const KEY_SEPARATOR = '\u0000';
// Branch rows and where the full name is read — A1.
const BRANCH_ROW = 'tr[role="row"][data-component="Table.Row"]';
const BRANCH_LINK = 'a[data-component="BranchName"]';
const BRANCH_NAME = '[title]';
// Native sections on the overview: an h2 title and the table it labels — A8.
const SECTION_TABLE = 'table[aria-labelledby]';
// Default badge — A7. Protection has no DOM at all on GitHub, so isProtected stays false.
const DEFAULT_BADGE = '[data-component="Label"][data-variant="default"]';
const DEFAULT_BADGE_TEXT = 'Default';
// End of results and empty state — A4, A5.
const PAGINATION = 'nav[aria-label="Pagination"]';
const NEXT_PAGE = 'a[data-component="Pagination.NextPage"][rel="next"]';
const BLANKSHELL_HEADING = 'h2[data-component="Blankslate.Heading"]';
const BLANKSHELL_DESCRIPTION = 'p[data-component="Blankslate.Description"]';

export type BranchView = 'all' | 'active' | 'stale' | 'yours' | 'overview';

export type PageLocation = { pathname: string; search?: string };

export type Layout = { ok: true; region: Element; toolbarAnchor: Element } | { ok: false };

export function recognizeLayout(doc: Document): Layout {
  const region = doc.querySelector(RESULTS_REGION);
  if (!region) return { ok: false };
  const search = region.parentElement?.querySelector(NATIVE_SEARCH);
  return { ok: true, region, toolbarAnchor: search ?? region };
}

function isView(value: string | undefined): value is BranchView {
  return value === 'all' || value === 'active' || value === 'stale' || value === 'yours';
}

// A view segment in the address, else the selected tab, else an observed page title.
function viewOf(doc: Document, loc: PageLocation): BranchView {
  const fromPath = loc.pathname.split('/')[4];
  if (isBranchesPath(loc.pathname) && isView(fromPath)) return fromPath;
  const tab = doc.querySelector(VIEW_TAB);
  const fromTab = tab?.getAttribute('href')?.split('/branches')[1]?.replace(/\//g, '');
  if (isView(fromTab)) return fromTab;
  const title = doc.querySelector(PAGE_TITLE)?.textContent?.trim() ?? '';
  return VIEW_TITLES[title] ?? 'overview';
}

function queryOf(doc: Document, loc: PageLocation): string {
  const input = doc.querySelector<HTMLInputElement>(SEARCH_INPUT);
  const committed = input?.getAttribute('value');
  if (committed) return committed;
  return new URLSearchParams(loc.search ?? '').get('query') ?? '';
}

export function readScope(
  doc: Document,
  loc: PageLocation,
): { view: BranchView; query: string; key: string } {
  const view = viewOf(doc, loc);
  const query = queryOf(doc, loc);
  return { view, query, key: `${view}${KEY_SEPARATOR}${query}` };
}

export type NativeRow = {
  name: string;
  href: string;
  isDefault: boolean;
  isProtected: boolean;
  section: string | null;
  /** The "Updated" column: who updated it, the visible date and the exact timestamp. */
  updated: { author: string | null; text: string; title: string } | null;
  /** The check-status badge: its count, its state and GitHub's own label. */
  checks: { text: string; label: string; state: string } | null;
  /** The row's pull request: number, state, destination and GitHub's own label. */
  pullRequest: { text: string; href: string; label: string; state: string } | null;
  /** The "Behind Ahead" column, with the sentence GitHub gives the chart. */
  divergence: { ahead: number; behind: number; label: string } | null;
};

// Sections in document order; a table without a title h2 is an unnamed page, not a section.
function sectionsOf(doc: Document): { region: ParentNode; section: string | null }[] {
  const titled = [...doc.querySelectorAll(SECTION_TABLE)].map((table) => ({
    table,
    id: table.getAttribute('aria-labelledby') ?? '',
  }));
  if (titled.length === 0) return [{ region: doc, section: null }];
  return titled.map(({ table, id }) => ({
    region: table,
    section: doc.getElementById(id)?.textContent?.trim() || null,
  }));
}

// The columns GitHub puts beside the name. Read by what they are (a time element, the checks
// badge, the behind/ahead chart, a pull-request link), never by column position, which differs
// per row: the default branch has no chart and its pull-request cell holds the merge queue.
function readMeta(
  row: Element | null,
): Pick<NativeRow, 'updated' | 'checks' | 'pullRequest' | 'divergence'> {
  if (row === null) return { updated: null, checks: null, pullRequest: null, divergence: null };
  const time = row.querySelector('relative-time');
  const author = row.querySelector('a[class*="UserLink"]')?.getAttribute('href') ?? '';
  const checks = row.querySelector<HTMLElement>('[data-testid="checks-status-badge-button"]');
  const chart = row.querySelector('[role="img"][aria-label^="Ahead and behind counts"]');
  const pull = row.querySelector<HTMLAnchorElement>('a[data-hovercard-type="pull_request"]');
  const text = (node: Element | null): string => node?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const checksLabel = checks?.getAttribute('aria-label') ?? '';
  const pullLabel = pull?.getAttribute('aria-label') ?? '';
  const divergence = /(\d+) ahead, (\d+) behind/.exec(chart?.getAttribute('aria-label') ?? '');
  return {
    updated:
      text(time) === ''
        ? null
        : {
            author: author.split('/').filter(Boolean).pop() ?? null,
            text: text(time),
            title: time?.getAttribute('title') ?? '',
          },
    checks:
      text(checks) === ''
        ? null
        : { text: text(checks), label: checksLabel, state: checksLabel.replace(/^Status checks:\s*/, '') },
    pullRequest:
      pull === null
        ? null
        : {
            text: text(pull),
            href: pull.getAttribute('href') ?? '',
            label: pullLabel,
            state: pullLabel.split(' ')[0]?.toLowerCase() ?? '',
          },
    divergence:
      divergence === null
        ? null
        : {
            ahead: Number(divergence[1]),
            behind: Number(divergence[2]),
            label: chart?.getAttribute('aria-label') ?? '',
          },
  };
}

// The full name is the title attribute of the inner div, falling back to the link's text — A1.
function readRow(link: Element, section: string | null): NativeRow {
  const row = link.closest(BRANCH_ROW);
  const name = link.querySelector(BRANCH_NAME)?.getAttribute('title') || link.textContent || '';
  const badges = row ? [...row.querySelectorAll(DEFAULT_BADGE)] : [];
  return {
    name,
    href: link.getAttribute('href') ?? '',
    isDefault: badges.some((badge) => badge.textContent?.trim() === DEFAULT_BADGE_TEXT),
    isProtected: false,
    section,
    ...readMeta(row),
  };
}

export function readRows(doc: Document): NativeRow[] {
  return sectionsOf(doc).flatMap(({ region, section }) =>
    [...region.querySelectorAll(BRANCH_LINK)].map((link) => readRow(link, section)),
  );
}

// No result scoping: the first row whose full name is exactly equal, else null.
export function findNativeRow(doc: Document, fullName: string): Element | null {
  for (const link of doc.querySelectorAll(BRANCH_LINK)) {
    const row = readRow(link, null);
    if (row.name === fullName) return link.closest(BRANCH_ROW);
  }
  return null;
}

export type Completion =
  | { kind: 'end-signal' }
  | { kind: 'total-match' }
  | { kind: 'confirmed-empty' }
  | { kind: 'single-page' }
  | { kind: 'unknown' };

// Context readCompletion cannot recover from the document alone: whether the current scope is a
// paged list at all, and whether the page shown is the first one.
export type CompletionContext = { pagedView: boolean; firstPage: boolean };

// The page GitHub's own pager put in the address; anything absent or unusable is page 1.
export function readPage(loc: PageLocation): number {
  const page = Number(new URLSearchParams(loc.search ?? '').get('page') ?? '1');
  return Number.isFinite(page) && page > 1 ? page : 1;
}

export function readCompletion(
  doc: Document,
  rowCount: number,
  context: CompletionContext = { pagedView: false, firstPage: true },
): Completion {
  // A5: the native explicit empty state, and only with zero rows, proves zero.
  const heading = doc.querySelector(BLANKSHELL_HEADING)?.textContent?.trim();
  const description = doc.querySelector(BLANKSHELL_DESCRIPTION)?.textContent?.trim();
  if (rowCount === 0 && heading === 'No branches' && description?.startsWith('No branches match')) {
    return { kind: 'confirmed-empty' };
  }

  // REQ-BC-12: on page 1 a rendered list with no enabled Next control is the whole scope
  // GitHub presents. That covers search results, small views and a one-page /all. Zero rows
  // still need the blankslate above; an empty page is not proof of an empty scope.
  const pager = doc.querySelector(PAGINATION);
  const next = pager?.querySelector(NEXT_PAGE);
  const nextDisabled = next?.getAttribute('aria-disabled') === 'true';
  if (context.firstPage) {
    if (rowCount > 0 && (pager === null || next === null || nextDisabled)) {
      return { kind: 'single-page' };
    }
    return { kind: 'unknown' };
  }

  // A4, for a paged view past its first page: pager absence is the primary end evidence and a
  // disabled Next is the secondary one. Views that never had a pager were handled on page 1.
  if (!context.pagedView) return { kind: 'unknown' };
  if (!pager) return { kind: 'end-signal' };
  return nextDisabled ? { kind: 'end-signal' } : { kind: 'unknown' };
}
