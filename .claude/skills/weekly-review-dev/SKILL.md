---
name: weekly-review-dev
description: 주간 마무리, 재배치 기능 검증 및 개발
---
1. CLAUDE.md 및 `.claude/knowledge/review-rewards.md`와 algorithms.md를 읽는다.
2. MCP `read_knowledge`로 review-rewards 문서를 조회한다.
3. `node --test tests/review.test.mjs`로 이월 및 재배치 계산을 검증한다.
4. `node scripts/verify-offline.mjs`로 전체 회귀 테스트를 실행한다.
5. 실제 웹에서 기록 수정, 외부 일정 충돌과 과부하 경고를 확인한다. 미검증은 명시한다.
