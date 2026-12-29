# jira-expand-extension

A Chrome and Firefox extension that expands the collapsed sections of Jira Cloud tickets as they load, so you don't have to click "Show full description" on every ticket.

Get it from the [Chrome Web Store](https://chromewebstore.google.com/detail/auto-expand-for-jira/cglojieljljmhjdjbpcbigigipmlheej).

Atlassian tracks the request for a setting that shows full descriptions and other long text fields in [JRACLOUD-100026](https://jira.atlassian.com/browse/JRACLOUD-100026). If you want that built into Jira, vote for it there.

## Preview

The red arrows mark the controls the extension clicks. Ticket content is made up.

| Without the extension | With the extension |
|-----------------------|--------------------|
| ![Description and details collapsed](store/screenshots/1-description-before.png) | ![Full description shown](store/screenshots/1-description-after.png) |
| ![Child work items showing 5 of 6, details collapsed](store/screenshots/2-lists-before.png) | ![All 6 child work items shown](store/screenshots/2-lists-after.png) |

All linked work items and the extra details fields, expanded:

![All 6 linked work items and the full details panel shown](store/screenshots/3-links-details-after.png)

## What it expands

Each of these has its own checkbox on the extension's options page. All four are on by default.

| Option | Jira control it clicks |
|--------|------------------------|
| Full description | Show full description |
| All child work items | Show more child work items |
| All linked work items | Show more linked work items |
| More details | Show more details |

Each section is expanded once per ticket load, so you can still collapse it by hand.

It runs on `https://*.atlassian.net/*`, stores only the four checkbox values (in the browser's sync storage), and sends nothing anywhere.

## Install

Get it from the [Chrome Web Store](https://chromewebstore.google.com/detail/auto-expand-for-jira/cglojieljljmhjdjbpcbigigipmlheej).

To change the options, open the extension's **Details** page and click **Extension options**. In Firefox, open `about:addons`, click the extension, and pick the **Preferences** tab.

### From source

In Chrome:

1. Clone this repo.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `extension/` folder.

In Firefox 142 or later:

1. Clone this repo.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on** and pick `extension/manifest.json`.

Firefox removes a temporary add-on when it restarts. Keeping it installed normally takes a build signed by Mozilla, which this project does not publish yet.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to report a bug or send a change.

There is no build step. The extension is the plain files in `extension/`.

```bash
node --test
```

The controls are found by Jira's `data-testid` attributes, listed in `extension/targets.js`. If Atlassian renames one, that option stops working until the selector is updated there.

The icons in `extension/icons/` are rendered from `icon.svg` with ImageMagick:

```bash
for s in 16 48 128; do magick -background none -density 384 icon.svg -resize ${s}x${s} -strip extension/icons/$s.png; done
```

## Releases

Every merge to `main` that changes the extension publishes a new version. The workflow numbers it, so you never edit the version to ship a change.

- **While a pull request is open**, every push to it runs the tests and rebuilds a GitHub pre-release tagged `pr-<number>`. A comment on the pull request links to the zip, says how to install it, and names the version a merge would release. The pre-release is removed when the pull request closes.
- **When it merges to `main`**, the workflow creates the GitHub release `v<version>`, uploads the same zip to the Chrome Web Store, and submits it for review. It goes live when Google approves it.
- **If the merge changes nothing under `extension/`**, it releases nothing.

Each release is the latest `vX.Y.Z` tag with the patch number raised by one (`.github/next-version.sh`). The workflow writes that version into the zip's manifest; the `version` in `extension/manifest.json` is not updated and will lag behind. To start a new minor or major version, set `version` there to it, for example `0.2.0`. A manifest version higher than the latest release is used as it is.

The Chrome Web Store upload is skipped unless the repository variables `CWS_PUBLISHER_ID`, `CWS_ITEM_ID`, `GCP_SERVICE_ACCOUNT`, and `GCP_WORKLOAD_IDENTITY_PROVIDER` are set.

To publish `main`'s current version to the store by hand, run the workflow from the Actions tab or with:

```bash
gh workflow run build.yml --ref main
```

Not affiliated with or endorsed by Atlassian.
