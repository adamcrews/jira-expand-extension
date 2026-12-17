// One entry per checkbox on the options page. Shared by content.js and options.js.
// Each selector matches its button only while the section is collapsed: the first and
// last by aria-expanded, the two lists by the fade Jira draws above a collapsed list.
const TARGETS = [
  {
    key: 'description',
    label: 'Full description',
    selector: '[data-testid="description-field.description-truncation.toggle"][aria-expanded="false"]',
  },
  {
    key: 'childItems',
    label: 'All child work items',
    selector: '[data-testid="child-issues-panel.show-all-fade"] + [data-testid="child-issues-panel.show-all"]',
  },
  {
    key: 'linkedItems',
    label: 'All linked work items',
    selector:
      '[data-testid="issue-view-content-issue-links.show-all-fade"] + [data-testid="issue-view-content-issue-links.show-all"]',
  },
  {
    key: 'details',
    label: 'More details',
    selector: '[data-testid="work-item.details-tab-content.see-more-fields-button"][aria-expanded="false"]',
  },
];
