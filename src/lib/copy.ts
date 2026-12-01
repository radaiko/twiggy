// Every user-visible string of docs/design/tree-view.md, verbatim.
// No string contains the word "all" except the native view name "All".

export type PartialReason = 'manual-scroll' | 'stop-button' | 'stalled' | 'page-budget' | 'preview';

export const COPY = {
  // GitHub's own badge labels, shown on a branch row (REQ-TR-3).
  defaultBadge: 'Default',
  protectedBadge: 'Protected',
  // The compact form of GitHub's "Behind Ahead" column, beside the branch name.
  updatedBy: (login: string) => `Updated by ${login}`,
  aheadCount: (n: number) => `↑${n}`,
  behindCount: (n: number) => `↓${n}`,
  // GitHub's own column labels, over the rows they describe (REQ-TR-16).
  columnBranch: 'Branch',
  columnUpdated: 'Updated',
  columnChecks: 'Check status',
  columnDivergence: 'Behind / Ahead',
  columnPullRequest: 'Pull request',
  switchLabel: 'Tree view',
  switchDescription: "Group branch names into folders. Turn off to use GitHub's list.",
  unsupportedSwitchDescription: 'Reload after GitHub finishes loading, or use the native list.',
  pageOneSwitchDescription: 'Open the first page of this list to use tree view.',
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
  collectingTitle: 'Collecting branches…',
  collectingDetail:
    "Twiggy pages through GitHub's list to load this view. You can stop at any time.",
  branchesCollected: (n: number) => `${n === 1 ? '1 branch' : `${n} branches`} collected`,
  stopCollecting: 'Stop collecting',
  collectionComplete: (n: number) => `Collection complete. ${n === 1 ? '1 branch' : `${n} branches`} in this view.`,
  partialTitle: (n: number) => `Partial tree — ${n === 1 ? '1 branch' : `${n} branches`} collected`,
  previewTitle: (n: number) => `Preview tree — at least ${n === 1 ? '1 branch' : `${n} branches`}`,
  partialReasons: {
    'manual-scroll': 'Collection stopped when you scrolled. More branches may be missing.',
    'stop-button': 'You stopped collection. More branches may be missing.',
    stalled: 'GitHub did not load more branches. Twiggy could not confirm this view is complete.',
    'page-budget': 'Twiggy stopped to keep GitHub responsive. Load more branches to continue.',
    preview: 'GitHub shows only a preview here. Open the full list for a complete tree.',
  },
  openFullList: 'Open the full list',
  tryCollectingAgain: 'Try collecting again',
  loadMore: 'Load more branches',
  showGitHubList: 'Show GitHub list',
  showBranchInGitHubList: 'Show branch in GitHub list',
  emptyViewHeading: 'No branches in this view',
  emptyViewDetail: 'Choose another GitHub view to see more branches.',
  emptySearchHeading: 'No branches match this search',
  emptySearchDetail: "Change GitHub's search or choose another view.",
  unsupportedStatus: "Twiggy cannot read this branches layout. GitHub's list is unchanged.",
  compare: 'Compare',
  rename: 'Rename',
  delete: 'Delete',
  actionsFor: (fullBranchName: string) => `Actions for ${fullBranchName}`,
  actionUnavailable: 'Not available in GitHub for this branch.',
  controlLostStatus: "Use GitHub's controls for this branch.",
  rowGoneStatus: (fullBranchName: string) =>
    `GitHub's row for ${fullBranchName} is no longer available. Reload the branches page.`,
  treeLabel: 'Branches grouped by folder',
  openBranch: (fullPath: string) => `Open branch ${fullPath}`,
  atLeastCollected: (n: number) => `At least ${n} collected ${n === 1 ? 'branch' : 'branches'}`,

} as const;

export function scopeText({
  n,
  view,
  complete,
  query,
}: {
  n: number;
  view: string;
  complete: boolean;
  query: boolean | string;
}): string {
  const unit = complete ? 'branches' : 'collected';
  const count = n === 1 ? `1 ${complete ? 'branch' : 'collected'}` : `${n} ${unit}`;
  return `${count} · ${view}${query ? ' · Search results' : ''}`;
}
