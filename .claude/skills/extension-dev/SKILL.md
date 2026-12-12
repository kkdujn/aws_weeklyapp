---
name: extension-dev
description: Develop and verify the WeeklyPlanner Chrome extension and web bridge.
---
Read `.claude/knowledge/extension.md`, `architecture.md`, and `coding-guidelines.md` before editing. Use MCP `read_knowledge` with name `extension` and `project_status` to inspect project. Preserve manifest V3, explicit pairing, minimal data, offline queue and no npm. Run `node scripts/verify-offline.mjs`. Manually load unpacked and test pairing, partial progress and actual minutes, hidden fixed activities, completed collapse, reconnection, test alert, scheduled notification, and side panel. Report untested items.
