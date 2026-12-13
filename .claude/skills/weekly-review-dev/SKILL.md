---
name: weekly-review-dev
description: 주간 마무리, 재배치 기능 검증 및 개발
---
1. CLAUDE.md 및 `.claude/knowledge/review-rewards.md`와 algorithms.md를 읽는다.
2. MCP `read_knowledge`로 review-rewards 문서를 조회한다.
3. `node --test tests/review.test.mjs`로 이월 및 재배치 계산을 검증한다.
4. `node scripts/verify-offline.mjs`로 전체 회귀 테스트를 실행한다.
5. 실제 웹에서 기록 수정, 외부 일정 충돌과 과부하 경고를 확인한다. 미검증은 명시한다.

- v1.5.3: 별도 주간 마무리 메뉴를 제거하고 효율성 리포트에 활동별 계획·실제·미수행 시간, 시간 이행률, 다음 주 목표 선택 및 배치 미리보기를 통합한다. 현실적 목표 조정은 기본 목표와 실제 수행시간의 평균을 분 단위로 올림하며, 기본 목표의 70% 이상, 100% 이하로 제한한다. 기록이 없으면 기본 목표를 유지한다. 기존 추천 함수는 호환용으로 남긴다.
