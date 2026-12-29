# Contributing

Thanks for your interest in improving Auto Expand for Jira. Bug reports, fixes, and small improvements are all welcome.

## Reporting a bug

Open an [issue](https://github.com/adamcrews/jira-expand-extension/issues) and include:

- What you expected to expand, and what happened.
- Where in Jira it happened: the full ticket page, a board pop-up, or a side panel.
- Your browser and its version, and the extension's version (shown on `chrome://extensions` or `about:addons`).
- Any errors in the page's console.

Please don't post screenshots or text from private tickets. Describe the section, or reproduce it on a ticket with nothing confidential in it.

Jira changes often. If a section used to expand and has stopped, Atlassian has probably renamed the control. Say so in the issue, because that usually narrows the fix to one line in `extension/targets.js`.

## Suggesting a change

For anything larger than a small fix, open an issue before you write code, so the approach is agreed first.

The extension has a single purpose: expanding the collapsed sections of Jira tickets. The Chrome Web Store requires it to stay that way, so features outside that purpose will be declined.

## Setting up

There is no build step. You need a current LTS release of Node.js, and only for the tests.

1. Fork and clone this repo.
2. In Chrome, open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and pick the `extension/` folder.
3. In Firefox, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and pick `extension/manifest.json`.
4. After each change, click the reload button on the extension's card, then reload the Jira tab.

Run the tests with:

```bash
node --test
```

## Making a change

- **Selectors** live in `extension/targets.js`. Each one must match a control only while its section is collapsed. A new entry there gets its own checkbox on the options page.
- **Tests** live in `test/`. Add or update one for any change in behavior.
- **Version:** don't edit `version` in `extension/manifest.json`. The release workflow numbers releases itself.
- **Permissions:** a new permission or host changes what the Chrome Web Store reviews. Raise it in an issue first.

## Pull requests

1. Create a branch from `main`.
2. Make your change and run `node --test`.
3. Write commit messages in the [Conventional Commits](https://www.conventionalcommits.org/) style, for example `fix: match the renamed description toggle`.
4. Open a pull request against `main`. Say what changed, why, and which Jira views you tested it on.

The tests run on every pull request. A pull request from a branch in this repo also gets a pre-release zip, with install steps in a comment. A pull request from a fork runs the tests only.

When a pull request merges, the workflow releases a new version if anything under `extension/` changed.

## License

By contributing, you agree that your contributions are licensed under the [Apache License 2.0](LICENSE), the same license as the project.
