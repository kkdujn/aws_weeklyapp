---
name: activity-logging-dev
description: WeeklyPlanner 활동 로깅, 기록 검증 및 추적 기능 개발 시 실행할 체크리스트입니다.
disable-model-invocation: true
---
# Activity Logging Development

1. `.claude/knowledge/architecture.md`와 `.claude/knowledge/algorithms.md`를 먼저 읽습니다.
2. `public/js/engine.js` ActivityLog 스키마와 `public/js/app.js` LogModal을 확인합니다.
3. planned/actual 시간과 선택적 actualCount 입력을 검증하고 비정상/음수 값 처리를 검사합니다.
4. `tests/engine.test.mjs`에 완료율, 로그 교체, 미완료 이월 테스트를 추가합니다.
5. `node scripts/verify-offline.mjs`를 실행하고 UI에서 기록 저장·수정·새로고침 보존을 시연합니다.
6. 실제 완료 검증을 거친 항목만 KB의 phase-checklist에 체크합니다.
