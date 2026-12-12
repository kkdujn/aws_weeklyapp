# Coding Guidelines Knowledge Base

- JavaScript 입력 검증. 데이터 구조는 `public/js/engine.js`에 모아서 정의한다.
- 예약 알고리즘, 긴급도, 데이터 분석은 **pure functions**를 원칙으로 작성한다.
- DOM 렌더링과 순수 계산 로직을 분리한다.
- 사용자 입력 길이, 숫자 범위를 검사하고 사용자 HTML을 직접 삽입하지 않는다.
- 시간 단위는 정수 **분**, 날짜는 로컬 타임존 YYYY-MM-DD, 주 시작은 월요일.
- Hook 예시들은 `.claude/settings.json`의 유효한 이벤트 스키마를 따르며 임의의 `pre-commit`, `post-save` 키를 사용하지 않는다.
- 커밋 전 `node scripts/verify-offline.mjs`를 통과해야 한다. 테스트 최소 목표 80%는 정량 목표이며 미측정일 때 달성 주장 금지.
- 수정마다 `tests/engine.test.mjs` 테스트를 보강. Git commit: `[PhaseN] 기능: 요약` 형식.
- 외부 개인정보/API 키는 저장하거나 테스트 fixture로 제출하지 않는다.
