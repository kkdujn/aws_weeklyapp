---
name: calendar-integration-dev
description: Google 읽기 전용 조회와 ICS 가져오기과 외부 일정 우선 배치 기능을 개발하고 검증한다.
---
1. `.claude/knowledge/calendar.md`, `algorithms.md`, `architecture.md`를 읽는다.
2. `public/js/calendar.js` 및 `engine.js`의 파일 변환/고정 배치 로직을 확인한다. google-calendar.js의 OAuth 읽기 권한과 토큰 메모리 보관을 확인한다. npm은 추가하지 않는다.
3. MCP `read_knowledge`로 calendar 문서를 읽고 `preview_week`에 외부 고정 일정을 전달해 충돌 여부를 검증한다.
4. `node scripts/verify-offline.mjs`를 실행한다. 실제 Google Calendar 인증 및 가져오기는 브라우저에서 별도 확인한다.
