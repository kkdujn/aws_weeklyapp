# Google Calendar 단방향 연동
- Google Identity Services 토큰 모델, calendar.events.readonly, 기본 캘린더 GET events, 선택 주 범위, 페이지 처리 및 반복 일정 확장. 토큰 메모리 보관, 로그/백업 금지.
- 취소/투명/거절 일정 제외. 종일 일정 및 자정 넘김 분할. 브라우저 시간대 기준.
- ICS 가져오기 대체 지원. 선택 주 이전 외부 캘린더 일정 교체, 수동 일정 및 기록 블록 보존, 충돌 경고.
- Google 쓰기 금지. 내보내기 UI 제거. 인증과 조회는 실제 브라우저에서 검증.
