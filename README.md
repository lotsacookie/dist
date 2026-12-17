# VeryClever

Mirror of the `https://clever.com` landing page.

- `index.html` is the page, served from `./`.
- `wp-content/` and `wp-includes/` hold its CSS and scripts at the same paths the original uses, so `index.html` references them relatively.
- Images, fonts and the Google Fonts / jsDelivr (select2) files still load from their original hosts.
- The OneTrust cookie-consent scripts were removed, since they only work on clever.com.

- A launcher script at the bottom of `index.html` (from `lotsacookie/dist`, with `coi-sw.js`) opens a popup titled "My learning | Vocab.com": "Log in as a student" opens it as `about:blank`, "For schools" is set to do nothing for now; set `ENABLE_BLOB = true` in the script at the bottom of `index.html` to make it open a `blob:` URL. It also tries to open automatically on load; the page buttons stay visible.

The `pull-clever` workflow (Actions tab) can re-crawl the page into `Site/` if it needs refreshing.

- The `REPO` value in the launcher script currently points at `TomIll6/dist`. Run the `update-repo-ref` workflow (Actions tab, manual) any time that account's username or repo name changes: it resolves the tracked repo by its stable repo ID (stored in `repo.json` next to `index.html` after the first run; the page loads it with a cache buster on every visit, with the `REPO` value in the script as fallback) and rewrites `REPO` in `index.html` to match wherever it now lives. If the tracked repo ever goes private, add a `REPO_WATCH_TOKEN` secret (a PAT with read access to it) and the workflow will use it automatically.
