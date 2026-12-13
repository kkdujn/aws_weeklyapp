---
name: efficiency-analysis-dev
description: WeeklyPlanner 개인 효율성 분석, 세 가지 목표 추천 및 다음주 재생성 구현 시 사용합니다.
disable-model-invocation: true
---
# Efficiency Analysis Development

1. `.claude/knowledge/algorithms.md`의 시간 이행률과 개수 진척 차이를 숙지합니다.
2. MCP 도구 `read_knowledge(name="algorithms")`로 개발 기준을 재확인합니다.
3. MCP 도구 `score_urgency` 및 `preview_week`를 사용해 알고리즘 상태를 점검합니다.
4. `analyzeEfficiency`, `recommendedTargets`, `effectiveTargetMinutes`, `carryover`, `generatePlan`을 확인/개선합니다.
5. 표본이 너무 적은 경우, 초과달성, 미완료 시간, 마감 이후 배치 여부에 대한 테스트를 작성합니다.
6. 이월·기존 목표 유지·현실적 목표 조정 선택 후 다음주 화면과 일정이 변화하는지 확인합니다.
7. `node scripts/verify-offline.mjs`; 완료 증거를 KB phase-checklist에 반영합니다.

- v1.5.3: 별도 주간 마무리 메뉴를 제거하고 효율성 리포트에 활동별 계획·실제·미수행 시간, 시간 이행률, 다음 주 목표 선택 및 배치 미리보기를 통합한다. 현실적 목표 조정은 기본 목표와 실제 수행시간의 평균을 분 단위로 올림하며, 기본 목표의 70% 이상, 100% 이하로 제한한다. 기록이 없으면 기본 목표를 유지한다. 기존 추천 함수는 호환용으로 남긴다.
