# Chrome Web Store listing

Text and images for the Developer Dashboard. The dashboard is filled in by hand; the API only uploads new packages.

## Store listing tab

**Icon image:** `extension/icons/128.png`

**Screenshots:** the five 1280×800 captures in `store/screenshots/`, in file-name order. They are real Jira pages with made-up ticket content and red arrows on the controls the extension clicks. The same captures without arrows are in `store/screenshots/plain/`. `store/screenshot-1280x800.png` is the older illustration, rendered from `store/screenshot.html`.

**Category:** Workflow & Planning

**Language:** English

**Detailed description:**

```text
Jira Cloud collapses long descriptions, child work item lists, linked work item lists, and the details panel every time you open a ticket. Auto Expand for Jira clicks those "show more" controls for you as the ticket loads, so you see the whole ticket straight away.

What it expands:
• Full description
• All child work items
• All linked work items
• More details

Each one has its own checkbox on the extension's options page, so you can switch off the ones you don't want. Each section is expanded once per ticket load, so you can still collapse it by hand.

Privacy: the extension runs only on atlassian.net pages, stores only your four option choices, and collects or sends no data.

Open source: https://github.com/adamcrews/jira-expand-extension

Not affiliated with or endorsed by Atlassian. Jira is a trademark of Atlassian.
```

## Privacy practices tab

**Single purpose:**

```text
Automatically expands the collapsed sections of Jira Cloud ticket pages (description, child work items, linked work items, and details) so the full ticket is visible without extra clicks.
```

**Justification for storage:**

```text
Saves the user's four on/off choices from the options page (which ticket sections to expand) with chrome.storage.sync. Nothing else is stored.
```

**Justification for host permission:**

```text
The content script runs on https://*.atlassian.net/* because every Jira Cloud site is hosted on its own atlassian.net subdomain. On those pages it only finds Jira's "show more" buttons and clicks them. It does not read, collect, or transmit page content.
```

**Remote code:** No, I am not using remote code.

**Data usage:** tick none of the data types. The extension collects no user data.

**Certifications:** the three "I certify" boxes are yours to tick.

**Privacy policy:** none needed while the extension handles no user data.

## Settings page

Add a contact email and verify it from the link Google sends. This is account-level and only you can do it.
