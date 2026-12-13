# WeeklyPlanner — Claude Code 프로젝트 지침

이 파일과 Knowledge Base 문서를 먼저 읽고 작업한다. 소스: PRD 3.1 + 종합 기획서 3.0(2026-12-12).

1. 일정 알고리즘 수정 전 `.claude/knowledge/algorithms.md`와 `architecture.md`를 읽을 것.
2. 프론트엔드/테스트 수정 전 `.claude/knowledge/coding-guidelines.md`를 읽을 것.
3. 작업 시작 시 `.claude/knowledge/phase-checklist.md`의 해당 단계 확인. 완료 항목은 실제로 테스트된 것만 체크.
4. 배포 작업 전 `.claude/knowledge/deployment.md`와 `README.md`를 확인.
5. 코드를 바꾼 후 `node scripts/verify-offline.mjs`를 실행한다. Claude Code Write/Edit 도구에는 PostToolUse 테스트 Hook이 발동한다.
6. `.mcp.json`의 `weeklyplanner-project` MCP 서버에서 `read_knowledge`, `score_urgency`, `preview_week`, `project_status` 도구를 사용할 수 있다.
7. 스킬 `/weeklyplanner-init`, `/activity-logging-dev`, `/efficiency-analysis-dev`, `/deploy-weeklyplanner`를 각 단계에서 활용한다.
8. 실제로 구현하지 않은 기능을 완료했다고 주장하지 않는다. Google Calendar 백그라운드 자동 동기화, DB 서버, AI LLM 연동, 알림 서버는 **개발 범위에서 제외**한다.
9. 환경변수 또는 토큰을 코드, Hook 로그, MCP 응답, KB 파일에 기록하지 않는다.
10. 확장 프로그램 작업 전 `.claude/knowledge/extension.md`를 읽고 `/extension-dev` Skill 및 MCP `read_knowledge`를 활용한다. 웹과 확장 프로그램의 연동은 동일한 브라우저에서만 지원한다.

11. 캘린더 작업 전 `.claude/knowledge/calendar.md`를 읽고 `/calendar-integration-dev`를 활용한다.

12. 주간 마무리 및 재배치 작업 전 `.claude/knowledge/review-rewards.md` 및 `/weekly-review-dev`를 활용한다.
