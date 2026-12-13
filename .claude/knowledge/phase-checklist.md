# Phase Checklist Knowledge Base

## Phase 1 — MVP
- [x] HTML 화면 7개(설정·로깅·분석 포함 UI)
- [x] 활동 입력/수정/삭제
- [x] 필수 일정 자동 배치
- [x] 마감일 점수 기반 주간 일정
- [x] localStorage 저장
- [x] 사용자 고정 일정 직접 등록 및 JSON 백업
- [ ] Vercel 계정에 실제 공개 URL 배포 (사용자의 계정 권한 필요)
- [ ] 실제 브라우저 UI 검증

## Phase 2 — 활동 로깅 (서버 없이 구현)
- [x] 브라우저 내 활동 로깅 UI 및 계산
- [x] 기한/선호 시간대/사용자 고정 일정

## Phase 3 — 효율 분석
- [x] 시간 이행률/목표 개수 진척 계산
- [x] 이월·기존 목표 유지·현실적 목표 조정 제시
- [x] 목표 선택/다음주 일정 재생성
- [x] 미완료 시간 이월(활동당 최대 120분)
- [x] 앱 내 D-7~D-day 안내 계산



## 개발 도구
- [x] Claude PostToolUse Hook 및 Git pre-commit 설정
- [x] Skill 4개 + Knowledge Base 5개
- [x] 로컬 stdio MCP 4 tools
- [ ] Claude Code 실세션에서 각 Skill 호출 시연 (CLI 로그인 필요)
- [ ] Claude Code 실세션에서 MCP `/mcp` 연결 시연 (CLI 로그인 필요)
- [ ] 브라우저 Safari/Firefox 실제 환경 테스트

## 캘린더 파일 연동
외부 일정 우선 배치 및 ICS 처리 기준은 `calendar.md` 참조. API/OAuth/자동 동기화 제외. 실제 브라우저 확인은 별도 필요.

- v1.5.2: 별도 주간 마무리 메뉴를 제거하고 효율성 리포트에 활동별 계획·실제·미수행 시간, 시간 이행률, 다음 주 목표 선택 및 배치 미리보기를 통합한다. 명시적인 실제 수행량 기반 선택은 기록이 있을 때 0분도 허용하고, 기록이 없으면 기본 목표를 유지한다. 기존 추천 함수는 호환용으로 남긴다.
