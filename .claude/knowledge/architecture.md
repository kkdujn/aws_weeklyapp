# Architecture Knowledge Base

## 런타임
- **HTML + CSS + JavaScript** 클라이언트 SPA. 배포: Vercel(정적 산출물 `public/`).
- `public/js/app.js`: UI 7개 화면, 동작 및 상태관리.
- `public/js/engine.js`: 순수 스케줄링 함수, 마감일 우선순위, 기록 분석 및 다음 주 추천 로직.
- 현재 저장소: 브라우저 `localStorage` (`weeklyplanner:static-v1` 키). **사용자 간 동기화 또는 서버 DB 없음**.
- `.mcp.json` -> `mcp/server.mjs`: Claude Code와 연결되는 프로젝트 개발 도구 MCP; 웹 방문자와는 무관.
- `.claude/settings.json` -> `.claude/hooks/post-write.cjs`: Claude의 Write/Edit 후 자동 검증.
- `.githooks/pre-commit`: 실제 Git commit 전 `node scripts/verify-offline.mjs`.
- `.claude/skills/*/SKILL.md`: 단계별 작업 루틴.

## 핵심 데이터
- Activity: weekly targetHours, optional targetCount, priority, deadline, preferredSlot.
- WeekPlan: weekStart, generatedAt, blocks[], unplanned{}, selected mode.
- ActivityLog: blockId, plannedMinutes, actualMinutes, optional actualCount, note.
- ExternalBlock: date, start/end, title (사용자가 직접 입력하는 고정 일정).

## 단순화된 개발 범위
웹 브라우저 안에서 모든 일정과 기록을 처리한다. 계정/인증, 서버 DB, 외부 캘린더 API, OAuth, 이메일/푸시는 개발하지 않는다. 서버 없는 정적 Vercel 배포를 목표로 한다.

## 캘린더 파일 연동
외부 일정 우선 배치 및 ICS 처리 기준은 `calendar.md` 참조. API/OAuth/자동 동기화 제외. 실제 브라우저 확인은 별도 필요.
