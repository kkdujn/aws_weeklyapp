# Chrome extension Knowledge Base
- Manifest V3, Chrome 116+, no npm or web store. Load unpacked `extension/`.
- Popup and side panel share popup.html/js/css. Background badge shows remaining non-fixed blocks.
- Pair only the active WeeklyPlanner web page; optional host permission requested on user action. Content script verifies exact origin/path and page marker. HTTPS or localhost only.
- Web localStorage is canonical. Extension chrome.storage.local caches current and next week task metadata; no notes or full DB sent. Offline checkbox updates queued by block ID; rejected if block no longer exists. Reopen paired page to sync. Check assumes planned minutes if no prior log; uncheck resets actual minutes to zero. Detailed hours/counts should be edited on web.
- No cross-device sync. Host permissions may cover other paths on same host but content script checks exact paired path before data access. Use one paired web URL consistently.
- Run `node scripts/verify-offline.mjs`; browser QA: pair, compare today, check/uncheck, close/reopen web, confirm pending cleared, open side panel.
