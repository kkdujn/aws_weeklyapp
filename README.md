# WeeklyPlanner

**[서비스 바로가기](https://awsweeklyapp.vercel.app)** | [GitHub 저장소](https://github.com/kkdujn/aws_weeklyapp)

버전: v1.5.4 · 웹 서비스 Vercel 배포 완료 (최신 수정본 반영 여부는 별도 확인)

> 계획은 현실적으로, 실천은 간편하게.

WeeklyPlanner는 활동 목표, 마감일, 기상·취침 및 집중 시간 설정을 고려해 주간 일정을 자동 생성하고, 실제 수행 기록에 기반해 다음 주 목표를 추천하는 웹 서비스입니다. Chrome 확장 프로그램을 통해 오늘의 할 일을 확인하고 진행률과 실제 수행시간을 기록할 수 있습니다.

## 주요 기능

- 활동 등록·수정·삭제, 목표시간 및 선택적 목표 개수 설정
- 기상·취침 및 하루 집중 시간 설정과 고정 일정을 고려한 주간 일정 생성
- 마감일 기반 긴급도 및 선호 시간대 반영, 배치 불가 시간 안내
- 실제 수행시간·성과·메모 기록 및 주간 효율성 분석
- 효율성 리포트에서 활동별 이월·기존 목표 유지·현실적 목표 조정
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

npm 설치와 별도 백엔드는 필요하지 않습니다. Google Calendar 연결은 OAuth Client ID와 사용자 동의가 필요합니다. 일정 추천은 LLM이 아닌 규칙 기반 알고리즘입니다.

## 서비스 이용 방법

별도 설치나 로컬 서버 실행 없이 [WeeklyPlanner](https://awsweeklyapp.vercel.app)에 접속합니다.

1. 활동명, 목표시간, 우선순위, 마감일 및 선호 시간대를 등록합니다.
2. 필요한 고정 일정을 추가하고 주간 일정을 생성합니다.
3. 활동을 수행한 후 목표 진행률과 실제 수행시간을 기록합니다.
4. 주간 효율성 리포트를 확인하고 다음 주 추천 목표를 선택합니다.

Chrome 확장 프로그램은 선택 사항이며, 웹 서비스만으로도 주요 기능을 이용할 수 있습니다.

## Chrome 확장 프로그램 설치

Chrome 116 이상을 사용합니다. 웹스토어 등록은 필요하지 않습니다.

1. 전체 프로젝트를 내려받고 압축을 해제합니다.
2. Chrome에서 `chrome://extensions`를 열고 개발자 모드를 활성화합니다.
3. **압축해제된 확장 프로그램을 로드**를 클릭하고 `extension/` 폴더를 선택합니다.
4. [WeeklyPlanner 웹 서비스](https://awsweeklyapp.vercel.app)를 열고 확장 아이콘을 클릭합니다.
5. **현재 웹 연결**을 선택하고 해당 사이트 접근을 허용합니다.
6. 오늘의 할 일을 확인하고 활동을 눌러 진행률과 수행시간을 저장합니다. 사이드 패널 버튼으로 옆에 일정을 표시할 수 있습니다.

웹을 닫아도 마지막 동기화 일정과 기록을 사용할 수 있습니다. 대기 기록은 같은 웹 주소를 다시 열면 반영됩니다. 필수 일과와 고정 일정은 확장 화면에 표시하지 않습니다. 활동을 펼쳐 0/25/50/75/100% 버튼 또는 직접 숫자 입력으로 진행률을 설정하고 실제 수행시간(분)을 별도로 저장합니다. 기록을 저장하면 100% 미만이어도 완료된 활동으로 이동하며, 저장된 달성률은 그대로 유지됩니다. 저장된 0% 기록도 미기록과 구분합니다. 기록한 활동은 남은 활동 수와 다음 일정 알림 대상에서 제외됩니다. 설정에서 정각/5/10/15분 전 알림을 선택하고 테스트 알림을 실행할 수 있습니다. Chrome이 실행 중이어야 하며 OS 알림 설정의 영향을 받습니다.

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

2026-12-13 재검증: 단위 및 기록 분류 테스트 36/36 (v1.5.4 기준), JavaScript 문법, 확장 구성 및 연결 표식, Hook 모의 입력, MCP 통신·KB 조회 통과. EC2의 Claude Code에서 MCP 도구와 CLAUDE.md 인식은 사용자 확인 완료 상태입니다. 실제 Skill 호출, Hook 자동 실행, MCP 도구 호출, 브라우저 동기화·알림 및 v1.5.4 재배포는 별도 검증이 필요합니다.

## 배포 및 업데이트

웹 서비스는 GitHub와 연결된 Vercel에 배포되어 있습니다.

| 항목 | 설정 |
|---|---|
| 공개 서비스 | https://awsweeklyapp.vercel.app |
| 저장소 | https://github.com/kkdujn/aws_weeklyapp |
| 개발 환경 | AWS EC2 / 개인 PC |
| Production Branch | main (Vercel 설정에서 확인) |
| 배포 대상 | public/ |
| Framework | Other, 빌드 및 패키지 설치 없음 |

기존 저장소를 clone한 작업 폴더에서 변경사항을 관리합니다. 다른 환경에서 작업을 시작하기 전에는 `git pull`로 최신 코드를 가져옵니다. 수정 파일을 적용하고 테스트한 뒤 아래와 같이 업로드합니다.

```bash
git status
node scripts/verify-offline.mjs
git add .
git commit -m "Update WeeklyPlanner"
git push origin main
```

Vercel은 연결된 Production Branch의 변경을 감지하여 자동 배포합니다. 배포 성공 여부는 Vercel 대시보드에서 확인합니다. 기존 서비스 URL은 유지됩니다. 직접 설치한 Chrome 확장 프로그램은 새 `extension/` 파일을 적용하고 `chrome://extensions`에서 별도로 새로고침합니다.

## 데이터 및 제한 사항

- 데이터는 동일 브라우저의 동일 사이트 주소에 저장됩니다. 다른 사이트 주소나 브라우저의 데이터는 자동 이전되지 않습니다.
- 서버 DB, 계정 및 기기 간 동기화는 지원하지 않습니다. JSON 백업 및 복원 기능을 지원합니다.
- 확장 프로그램은 사용자가 연결한 웹 주소와만 데이터를 교환하며 진행률 및 수행시간을 양쪽에서 기록합니다.
- 외부 캘린더 API 자동 동기화, 서버 푸시, LLM API를 사용하지 않습니다.
- 실제 서비스 효과 및 개발 시간 단축은 아직 사용자 실험으로 검증되지 않았습니다.

## 프로젝트 기획서

[최종 프로젝트 기획서](docs/PROJECT_PLAN.md)


## Google Calendar 단방향 연동 (v1.5.3)

- [서비스](https://awsweeklyapp.vercel.app)의 주간 일정에서 대상 주를 선택하고 Google 계정 연결 및 일정 가져오기를 누릅니다. 기본 캘린더의 바쁜 일정만 조회하며 반복 일정은 Google API에서 확장합니다.
- 가져온 일정은 고정 일정으로 우선 배치하고 미기록 활동을 재배치합니다. 기록된 블록은 보존하며 충돌은 경고합니다. 재조회는 선택 주의 이전 캘린더 일정을 교체합니다. ICS 가져오기는 대체 수단으로 유지합니다.
- Google 원본 일정 수정, 내보내기 및 등록 UI는 제공하지 않습니다. OAuth 읽기 전용 권한만 사용하며 토큰은 메모리에만 보관합니다. 연결 해제 시 가져온 일정은 브라우저에 남습니다.
- 개발자 Google Cloud 설정: Calendar API, 외부 테스트 사용자, calendar.events.readonly, 승인된 JavaScript 원본 https://awsweeklyapp.vercel.app. Client ID만 사용하고 Client Secret은 사용하지 않습니다.
- 기본 캘린더 외의 보조 캘린더 및 백그라운드 자동 동기화는 미지원. 브라우저에서 인증 및 실제 일정 조회 검증 필요.

## v1.5.3 주간 마무리 및 재배치

- 효율성 리포트에 통합된 주간 마무리: 활동별 미수행 시간 이월 / 기본 목표 유지 / 점진적 현실 목표 조정. 다음 주 배치 가능 시간과 미배치 시간을 미리 표시한다. 기록 없는 활동은 기본 목표를 유지한다.
- 주간 일정: 오늘 남은 일정 조정 및 이번 주 미수행 시간 재배치. 과거 및 기록한 블록을 보존하고 외부 일정, 마감일과 집중 시간 제한을 적용한다.
- 활동 기록: 웹 및 Chrome 확장에서 미완료 원인을 선택적으로 기록한다. 효율성 리포트에서 원인 집계, 시간대별 목표 달성률, 최근 주간 달성률을 확인한다. 원인에 따라 자동으로 목표를 변경하지 않는다.
- Hook, `/weekly-review-dev` Skill, MCP `read_knowledge`의 `review-rewards`, Knowledge Base, 전체 테스트를 업데이트했다.
- 기존 배포 주소는 유지하며 v1.5.3 배포는 GitHub push 후 확인한다. v1.5.3는 확장 프로그램 변경이 없으므로 기존 최신 확장을 유지한다.

- v1.5.3: 별도 주간 마무리 메뉴를 제거하고 효율성 리포트에 활동별 계획·실제·미수행 시간, 시간 이행률, 다음 주 목표 선택 및 배치 미리보기를 통합한다. 현실적 목표 조정은 기본 목표와 실제 수행시간의 평균을 분 단위로 올림하며, 기본 목표의 70% 이상, 100% 이하로 제한한다. 기록이 없으면 기본 목표를 유지한다. 기존 추천 함수는 호환용으로 남긴다.

## v1.5.4 일정표 간소화
- 자동 수면·식사·위생 일정 제거. 기상·취침, 하루 최대 집중시간 및 최소 여유 시간만 설정에서 관리한다.
- Google Calendar 및 직접 등록한 고정 일정은 그대로 표시하고 우선 배치한다. 기존 저장 계획에서 자동 생활 블록만 제거하며 수행 기록과 사용자 일정은 유지한다.
- 취침은 기상 이후 같은 날 또는 자정(00:00)으로 설정한다. 자정을 지난 취침은 이번 버전에서 미지원.


### v1.5.8 효율성 리포트 UI

- 활동별 이번 주 목표, 실제 수행, 미수행, 시간 이행률을 먼저 표시한다. 상세 분석은 접어서 제공한다.
- 다음 주 목표 설정을 누르면 활동별 선택을 한 번에 하나씩 표시한다. 이전 단계로 돌아가 선택을 수정할 수 있으며, 마지막에 배치 가능 시간과 미배치 시간을 확인한 뒤 저장한다. 기존 목표 계산 규칙은 유지한다.


### v1.5.9 화면 개선
효율성 리포트는 시간 이행률 막대와 목표·실제·미수행 시간을 표시한다. 연속된 동일 활동은 시간표에서만 합쳐 표시하며 원본 세션 ID와 기록은 유지한다. 합쳐진 블록을 클릭하면 세션별 기록을 선택한다.

### 진행률과 수행시간 기록 (v1.5.10)
웹과 Chrome 확장에서 진행률을 선택하면 계획 시간에 비례한 수행시간이 자동 입력됩니다. 실제 측정 시간이 다르면 직접 수정하세요. 이전에 0분으로 저장된 기록은 해당 활동을 열어 진행률 버튼을 다시 누르고 저장하면 수정할 수 있습니다.
