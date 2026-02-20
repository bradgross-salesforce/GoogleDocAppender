# Doc Appender

A Google Apps Script Editor Add-on that appends the full content of any Google Doc (with formatting preserved) into a destination document you choose from a managed list.

Designed for consolidating notes from multiple source documents — such as daily notes, meeting summaries, or per-project docs — into a single master notebook for use with NotebookLM or similar tools.

---

## Overview

- Add the **Doc Appender** menu to any Google Doc via an Editor Add-on install
- Manage a personal list of destination documents (stored per-user, not per-document)
- Append the current document's full content with a separator and timestamped attribution
- Supports text, tables, lists, and all formatting preserved via `element.copy()`
- Export your destination list as JSON for future import or sharing

---

## Prerequisites

- A Google account (personal or Workspace)
- Access to [Google Apps Script](https://script.google.com) — no local tooling required

---

## Installation

Choose the option that fits your situation:

### Option A — Share Script Project (personal or very small team)

1. Go to [script.google.com](https://script.google.com) and create a new standalone project named **Doc Appender**
2. Copy the contents of each file in this repo into the corresponding Apps Script files:
   - `appsscript.json` → the **Project Settings** manifest (enable "Show appsscript.json manifest file" in Settings)
   - `Code.gs` → the default script file
   - `Settings.html` → add a new HTML file named `Settings`
   - `AppendPicker.html` → add a new HTML file named `AppendPicker`
3. Save the project
4. Deploy as an Editor Add-on: **Deploy > New deployment > Editor Add-on**
5. Open any Google Doc → **Extensions > Add-ons > Manage add-ons** → find your deployment → Install
6. Reload the document — the **Doc Appender** menu appears

To share with a coworker: share the Apps Script project via Google Drive → they open it → **File > Make a copy** → they deploy and install their own copy.

### Option B — Unlisted Marketplace App (recommended for teams, no IT required)

1. Complete step 1–3 from Option A
2. In the Apps Script project: **Deploy > New deployment > Editor Add-on**
3. In Google Cloud Console, configure the add-on listing as **Private / Unlisted** (not publicly searchable in the Workspace Marketplace)
4. Publish — you receive a shareable install URL
5. Send the URL to teammates → one click to install → no IT approval required in most orgs

### Option C — Internal Workspace Marketplace (most polished, requires IT once)

1. Complete Option B but set listing visibility to **Domain install**
2. Submit to your Google Workspace admin for one-time approval
3. Once approved, appears under **Extensions > Add-ons > Get add-ons** for everyone in the domain

**Recommendation:** Start with Option A while testing, switch to Option B to share with the team.

---

## First-Time Setup

1. Open any Google Doc and click **Doc Appender > Manage Destinations**
2. Paste the URL of a destination Google Doc into the input field and click **Look Up**
3. Confirm or edit the nickname (defaults to the document's actual name)
4. Click **Add** — the destination is saved to your account and available in all your Google Docs

---

## Daily Usage

### Append to a destination

1. Open the Google Doc you want to append **from**
2. Click **Doc Appender > Append to Destination**
   - If you have one destination: content appends immediately
   - If you have multiple destinations: a picker appears — select one and click **Append**
3. The current doc's content is appended to the destination with a separator and attribution line

Each appended block looks like this in the destination document:

```
────────────────────────────────────
Appended by: user@example.com — Thu, 20 Feb 2026 14:32:00 UTC

[content from source document]
```

### Manage destinations

Open **Doc Appender > Manage Destinations** to:

- **Add** a new destination by pasting its Google Doc URL
- **Rename** a nickname by clicking on it inline and editing, then clicking away
- **Remove** a destination with the Remove button
- **Export JSON** to copy your destination list (useful for sharing or backup)

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Could not parse a document ID" | Make sure you pasted a full Google Doc URL (contains `/d/`) or a valid 25+ character document ID |
| "Could not open document" | Verify you have at least Viewer access to the destination document |
| Doc Appender menu missing after install | Reload the document; the menu is added via `onOpen` |
| Nickname edits not saving | Click outside the nickname field to trigger the save (`blur` event) |
| Append fails with permission error | Re-authorize the add-on: **Extensions > Doc Appender > Manage add-ons > Authorize** |

---

## Data Model

Destinations are stored in `PropertiesService.getUserProperties()` under the key `destinations` as a JSON array. This means:

- Your list is tied to your Google account, not to any individual document
- The same list appears when you open the add-on from any Google Doc
- Uninstalling or reinstalling the add-on does not delete your saved destinations

```json
[
  { "docId": "1abc...", "docName": "Q1 Research Digest", "nickname": "Q1 Notebook" },
  { "docId": "2xyz...", "docName": "Product Notes Master", "nickname": "Product NLM" }
]
```

Use **Export JSON** in Settings to back up or share your list. A future import UI can load this JSON without any schema changes.

---

## File Structure

```
/
├── appsscript.json     # Manifest: OAuth scopes, add-on config, V8 runtime
├── Code.gs             # Server-side logic (menu, append, destinations CRUD)
├── Settings.html       # Manage destination documents modal
├── AppendPicker.html   # Select destination when multiple are saved
└── README.md           # This file
```

---

## License

MIT
