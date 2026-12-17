# jira-expand-extension

A Chrome extension that expands the collapsed sections of Jira Cloud tickets as they load, so you don't have to click "Show full description" on every ticket.

## What it expands

Each of these has its own checkbox on the extension's options page. All four are on by default.

| Option | Jira control it clicks |
|--------|------------------------|
| Full description | Show full description |
| All child work items | Show more child work items |
| All linked work items | Show more linked work items |
| More details | Show more details |

Each section is expanded once per ticket load, so you can still collapse it by hand.

It runs on `https://*.atlassian.net/*`, stores only the four checkbox values (in Chrome sync storage), and sends nothing anywhere.

## Install from source

1. Clone this repo.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `extension/` folder.

To change the options, open the extension's **Details** page and click **Extension options**.

## Development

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

Releases follow pull requests, and the workflow numbers them. You never edit the version to ship a change.

- **While a pull request is open**, every push to it runs the tests and rebuilds a GitHub pre-release tagged `pr-<number>`. A comment on the pull request links to the zip, says how to install it, and names the version a merge would release. The pre-release is removed when the pull request closes.
- **When it merges to `main`**, the workflow creates the GitHub release `v<version>`, uploads the same zip to the Chrome Web Store, and submits it for review. It goes live when Google approves it.
- **If the merge changes nothing under `extension/`**, it releases nothing.

Each release is the latest `vX.Y.Z` tag with the patch number raised by one (`.github/next-version.sh`). The workflow writes that version into the zip's manifest; the `version` in `extension/manifest.json` is not updated and will lag behind. To start a new minor or major version, set `version` there to it, for example `0.2.0`. A manifest version higher than the latest release is used as it is.

To publish `main`'s current version by hand, for example after finishing the store setup, run the workflow from the Actions tab or with:

```bash
gh workflow run build.yml --ref main
```

### Chrome Web Store setup (one time)

The `publish` job is skipped until the `CWS_ITEM_ID` repository variable exists.

1. **Publish the first version by hand.** The API cannot create an item. Upload a release zip in the [Developer Dashboard](https://chrome.google.com/webstore/devconsole), and fill in the Store listing and Privacy tabs. Note the item ID (Package tab) and your publisher ID (Publisher > Settings).
2. **Create a service account that GitHub can sign in as.** In a Google Cloud project, enable the "Chrome Web Store API" in the console, then run:

   ```bash
   PROJECT_ID=your-project-id
   REPO=adamcrews/jira-expand-extension

   gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project "$PROJECT_ID"
   gcloud iam service-accounts create cws-publisher --project "$PROJECT_ID"

   gcloud iam workload-identity-pools create github --project "$PROJECT_ID" --location global
   gcloud iam workload-identity-pools providers create-oidc jira-expand-extension \
     --project "$PROJECT_ID" --location global --workload-identity-pool github \
     --issuer-uri "https://token.actions.githubusercontent.com" \
     --attribute-mapping "google.subject=assertion.sub,attribute.repository=assertion.repository" \
     --attribute-condition "assertion.repository == '$REPO'"

   POOL=$(gcloud iam workload-identity-pools describe github --project "$PROJECT_ID" --location global --format "value(name)")
   gcloud iam service-accounts add-iam-policy-binding "cws-publisher@$PROJECT_ID.iam.gserviceaccount.com" \
     --project "$PROJECT_ID" --role roles/iam.workloadIdentityUser \
     --member "principalSet://iam.googleapis.com/$POOL/attribute.repository/$REPO"
   ```

   No key file is created. GitHub exchanges its own short-lived token for a Google one on each run.
3. **Give the service account access to the store.** Add `cws-publisher@PROJECT_ID.iam.gserviceaccount.com` in the Developer Dashboard under Account. A publisher can have one service account.
4. **Set the repository variables.** None of these are secrets.

   ```bash
   gh variable set CWS_PUBLISHER_ID --body "your-publisher-id"
   gh variable set CWS_ITEM_ID --body "your-32-character-item-id"
   gh variable set GCP_SERVICE_ACCOUNT --body "cws-publisher@$PROJECT_ID.iam.gserviceaccount.com"
   gh variable set GCP_WORKLOAD_IDENTITY_PROVIDER --body "$POOL/providers/jira-expand-extension"
   ```

Two-step verification must be on for the Google account that owns the item.

Not affiliated with or endorsed by Atlassian.
