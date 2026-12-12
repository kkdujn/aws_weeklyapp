# WeeklyPlanner

서비스: https://awsweeklyapp.vercel.app

> 계획은 현실적으로, 실천은 간편하게.

WeeklyPlanner는 활동 목표, 마감일, 필수 생활시간을 고려해 주간 일정을 자동 생성하고, 실제 수행 기록에 기반해 다음 주 목표를 추천하는 웹 서비스입니다. Chrome 확장 프로그램을 통해 오늘의 할 일을 확인하고 진행률과 실제 수행시간을 기록할 수 있습니다.

## 주요 기능

- 활동 등록·수정·삭제, 목표시간 및 선택적 목표 개수 설정
- 수면·식사·개인위생과 사용자 고정 일정을 고려한 주간 일정 생성
- 마감일 기반 긴급도 및 선호 시간대 반영, 배치 불가 시간 안내
- 실제 수행시간·성과·메모 기록 및 주간 효율성 분석
- 보수적·현실적·도전적 목표 추천, 다음 주 계획 및 제한적 미완료 이월
- 앱 내 마감일 알림, 통계, 성취 배지, JSON 백업
- Chrome 팝업 및 사이드 패널, 오늘 일정, 진행률·수행시간 기록, 남은 활동 수, 다음 일정 알림

## 기술 스택

| 영역 | 기술 |
|---|---|
| Web | HTML, CSS, JavaScript |
| Storage | localStorage, chrome.storage.local |
| Extension | Chrome Manifest V3 |
| Automation | Claude Code, Node.js 22+, Git, MCP stdio |
| Deployment | GitHub + Vercel |

npm 설치, 외부 API 키 및 별도 백엔드가 필요하지 않습니다. 일정 추천은 LLM이 아닌 규칙 기반 알고리즘입니다.

## 로컬 실행

프로젝트 루트에서 Python이 설치되어 있다면 다음 명령을 실행합니다.

```bash
python -m http.server 8000 --directory public
```

브라우저에서 [http://localhost:8000](http://localhost:8000)에 접속합니다. 종료는 터미널에서 Ctrl+C입니다. `public/index.html`을 직접 열 수도 있으나 확장 프로그램 연결 및 일관된 저장소 사용을 위해 HTTP 실행을 권장합니다.

## Chrome 확장 프로그램 설치

Chrome 116 이상을 사용합니다. 웹스토어 등록은 필요하지 않습니다.

1. 전체 프로젝트를 내려받고 압축을 해제합니다.
2. Chrome에서 `chrome://extensions`를 열고 개발자 모드를 활성화합니다.
3. **압축해제된 확장 프로그램을 로드**를 클릭하고 `extension/` 폴더를 선택합니다.
4. WeeklyPlanner 웹 탭(로컬 HTTP 또는 배포 HTTPS 주소)을 열고 확장 아이콘을 클릭합니다.
5. **현재 웹 연결**을 선택하고 해당 사이트 접근을 허용합니다.
6. 오늘의 할 일을 확인하고 활동을 눌러 진행률과 수행시간을 저장합니다. 사이드 패널 버튼으로 옆에 일정을 표시할 수 있습니다.

웹을 닫아도 마지막 동기화 일정과 기록을 사용할 수 있습니다. 대기 기록은 같은 웹 주소를 다시 열면 반영됩니다. 필수 일과와 고정 일정은 확장 화면에 표시하지 않습니다. 설정에서 정각/5/10/15분 전 알림을 선택하고 테스트 알림을 실행할 수 있습니다. Chrome이 실행 중이어야 하며 OS 알림 설정의 영향을 받습니다.

확장 코드를 수정한 뒤에는 `chrome://extensions`에서 새로고침해야 합니다. GitHub에 push하는 것만으로 직접 설치된 확장 프로그램이 업데이트되지는 않습니다.

## 프로젝트 구조

```text
WeeklyPlanner/
├── public/                  # 정적 웹 배포 대상
│   ├── index.html
│   ├── styles.css
│   └── js/                   # UI 및 일정·분석 엔진
├── extension/               # Chrome 확장 프로그램
├── .claude/
│   ├── hooks/                # 코드 수정 후 검사
│   ├── skills/               # 개발 절차 재사용
│   ├── knowledge/            # Knowledge Base
│   └── settings.json
├── .githooks/                # Git pre-commit
├── mcp/server.mjs            # 로컬 MCP 서버
├── scripts/                 # 검증 및 설치 스크립트
├── tests/                   # 알고리즘 테스트
├── fixtures/                # 테스트 예시 데이터
├── docs/                    # 기획 문서
├── .mcp.json
├── CLAUDE.md
└── vercel.json
```

## 개발 자동화

웹 실행과 별개로 개발 검사에는 Node.js 22 이상이 필요합니다. npm은 필요하지 않습니다.

### Hook

Claude Code의 Write/Edit 계열 도구 실행 후 PostToolUse Hook이 자동 검사를 수행합니다. 일반 에디터의 모든 저장에 발동하는 Hook은 아닙니다. Git 커밋 전 검사를 활성화하려면 Git 초기화 후 다음을 실행합니다.

```bash
node scripts/install-git-hooks.mjs
node scripts/test-hooks.mjs
```

### Skill

프로젝트 루트에서 Claude Code를 실행하고 작업에 맞는 명령을 호출합니다.

| 명령 | 역할 |
|---|---|
| `/weeklyplanner-init` | 프로젝트 초기 설정 및 확인 |
| `/activity-logging-dev` | 수행 기록 기능 개발 |
| `/efficiency-analysis-dev` | 효율성 분석 및 추천 개발 |
| `/extension-dev` | Chrome 확장 프로그램 개발·검증 |
| `/deploy-weeklyplanner` | 배포 준비 및 검증 |

### MCP

`.mcp.json`으로 로컬 `weeklyplanner-project` 서버를 구성합니다. Claude Code에서 연결을 승인하고 `/mcp`로 상태를 확인합니다.

| 도구 | 역할 |
|---|---|
| `project_status` | 프로젝트 상태 조회 |
| `read_knowledge` | Knowledge Base 문서 조회 |
| `score_urgency` | 긴급도 점수 계산 |
| `preview_week` | 주간 일정 생성 미리보기 |

```bash
node scripts/test-mcp.mjs
```

### Knowledge Base

`CLAUDE.md`에서 작업별 참조 규칙을 지정하며 `.claude/knowledge/`에 아키텍처, 알고리즘, 코딩 표준, 개발 체크리스트, 배포 및 확장 프로그램 연동 지식을 관리합니다. 개발 전 관련 문서를 읽고 MCP `read_knowledge`로도 조회할 수 있습니다.

## 테스트

```bash
node scripts/verify-offline.mjs
```

확장 프로그램만 검사하려면 `node scripts/verify-extension.mjs`를 실행합니다.

2026-12-12 재검증: 알고리즘 12/12, JavaScript 문법, 확장 구성 및 연결 표식, Hook 모의 입력, MCP 통신·KB 조회 통과. 실제 브라우저 동작, Claude Code 실세션 Skill 및 MCP 연결, 새 버전의 Vercel 재배포는 별도 검증해야 합니다.

## GitHub 및 Vercel 배포

GitHub에 빈 저장소를 만든 뒤 전체 프로젝트를 올립니다. `.claude/`, `.mcp.json`, `.githooks/`, `vercel.json`도 포함합니다.

```bash
git init
git add .
git commit -m "Initial WeeklyPlanner project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/WeeklyPlanner.git
git push -u origin main
```

기존 Git 저장소라면 초기화 및 remote 등록을 반복하지 않습니다.

[Vercel](https://vercel.com/new)에서 GitHub 저장소를 Import합니다. 제공된 `vercel.json`에 맞춰 설정을 확인합니다.

| 설정 | 값 |
|---|---|
| Framework Preset | Other |
| Root Directory | 프로젝트 루트 (`./`) |
| Build Command | 없음 |
| Install Command | 없음 |
| Output Directory | public |

Deploy 후 발급된 HTTPS 주소에 접속하고 확장 프로그램을 해당 주소에 다시 연결합니다. 공개 URL: https://awsweeklyapp.vercel.app

### 수정 및 재배포

```bash
git add .
git commit -m "Update WeeklyPlanner"
git push
```

GitHub와 연결된 Vercel의 Production Branch에 push하면 자동 재배포됩니다. 확장 프로그램은 별도로 새로고침합니다.

## 데이터 및 제한 사항

- 데이터는 동일 브라우저의 동일 사이트 주소에 저장됩니다. localhost와 Vercel 주소는 저장소가 다릅니다.
- 서버 DB, 계정 및 기기 간 동기화는 지원하지 않습니다. JSON 백업 및 복원 기능을 지원합니다.
- 확장 프로그램은 사용자가 연결한 웹 주소와만 데이터를 교환하며 진행률 및 수행시간을 양쪽에서 기록합니다.
- 외부 캘린더, 서버 푸시, LLM API를 사용하지 않습니다.
- 실제 서비스 효과 및 개발 시간 단축은 아직 사용자 실험으로 검증되지 않았습니다.

## 프로젝트 기획서

[최종 프로젝트 기획서](docs/PROJECT_PLAN.md)

### v1.2.1 기록 분류
기록을 저장하면 진행률과 관계없이 완료된 활동으로 이동합니다. 목표 달성률은 입력값 그대로 유지하며, 기록한 활동은 다음 일정 알림과 남은 활동 개수에서 제외합니다.
