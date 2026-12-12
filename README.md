# WeeklyPlanner - 현실적인 성취율 반영 주간 플래너

## 실행
`public/index.html`을 브라우저로 열면 됩니다. 저장소 동작이 브라우저에서 제한될 경우 Python 설치 후 프로젝트 폴더에서 `python -m http.server 8000 --directory public` 실행, http://localhost:8000 접속.

## 기능
활동 관리, 필수 일과 및 고정 일정, 주간 자동 배치, 수행 기록, 효율성 리포트, 다음 주 목표 추천, 앱 내 마감 알림, JSON 백업. 처음에는 예시 활동이 표시됩니다. 데이터는 브라우저별 localStorage에 저장됩니다.

## 개발 자동화 (Node.js 22 이상, npm 불필요)
- `node scripts/verify-offline.mjs` 전체 검사
- `node scripts/test-hooks.mjs` Claude Write/Edit Hook 모의 입력 테스트
- `node scripts/test-mcp.mjs` MCP JSON-RPC 통신 테스트
- Git 초기화 후 `node scripts/install-git-hooks.mjs` 실행하면 실제 커밋 전 검사 등록
- Claude Code를 프로젝트 루트에서 실행하고 `/weeklyplanner-init`, `/activity-logging-dev`, `/efficiency-analysis-dev`, `/deploy-weeklyplanner` 호출. `/mcp`에서 weeklyplanner-project 연결 승인.
- CLAUDE.md 및 .claude/knowledge 문서를 참조하며 MCP read_knowledge로 조회 가능.

## 공개 배포 (GitHub Pages)
GitHub에 새 저장소 생성 → public 폴더 안의 index.html, styles.css, js 폴더를 저장소 루트에 업로드 → Settings → Pages → Deploy from a branch → main / (root) → Save. 개발 자동화 파일은 원본 프로젝트에 유지. 또는 Vercel에 전체 프로젝트 연결: Other, 설치/빌드 명령 없음, Output Directory public.

## 한계
Google Calendar, 서버 DB, 로그인, LLM, 서버 푸시 제외. 규칙 기반 추천이며 브라우저 간 동기화 없음. 실제 공개 배포와 Claude Code 실세션 및 브라우저 UI 검증은 사용자 환경에서 필요. A/B 수치는 실측 결과가 아닌 기획 예시.

## Chrome 확장 프로그램 직접 설치 (웹스토어 불필요)
1. `python -m http.server 8000 --directory public` 실행 후 `http://localhost:8000/` 접속. 또는 배포된 HTTPS 웹 URL을 연다.
2. Chrome 116 이상에서 `chrome://extensions` → 개발자 모드 → 압축해제된 확장 프로그램을 로드 → 이 프로젝트의 `extension` 폴더 선택.
3. 확장 아이콘을 고정하고 WeeklyPlanner 웹 탭에서 아이콘 클릭 → **현재 웹 연결** → 해당 사이트 접근 허용.
4. 오늘의 할 일 확인 및 체크. **사이드 패널** 버튼을 누르면 옆에서 확인 가능.
5. 웹 탭이 닫혀 있으면 마지막 동기화 일정이 표시되며 체크는 대기 상태로 저장. 동일 URL을 다시 열면 반영. 상세 시간/성과는 웹에서 기록한다. 확장 코드 변경 시 chrome://extensions에서 새로고침.

웹은 기존과 같이 `public/`만 배포한다. 확장 폴더는 직접 설치한다. 두 저장소는 별개이며 서버/계정 없이 연결된 같은 브라우저 안에서만 동기화한다. 연결 URL은 로컬과 배포 주소 중 하나를 사용한다. 기존 상세 기록에서 체크 해제하면 실제 수행시간이 0으로 변경되므로 주의한다.

개발 자동화: `/extension-dev` Skill, MCP `read_knowledge(name: extension)`, 확장 코드 검사 `node scripts/verify-extension.mjs`.
