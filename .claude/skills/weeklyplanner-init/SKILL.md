---
name: weeklyplanner-init
description: WeeklyPlanner 프로젝트 초기 설정, 구조 및 실행 검증을 수행합니다.
disable-model-invocation: true
---
# WeeklyPlanner Init

1. `CLAUDE.md`, `.claude/knowledge/architecture.md`, `.claude/knowledge/coding-guidelines.md`를 읽습니다.
2. Node.js 버전을 확인하고 `Node.js 설치 여부 확인`을 실행합니다.
3. `git rev-parse --is-inside-work-tree`로 Git 초기화 상태 확인, 없다면 사용자에게 Git 저장소를 준비하도록 설명합니다.
4. `node scripts/install-git-hooks.mjs`를 실행합니다.
5. `node scripts/verify-offline.mjs`를 실행하고 발견된 결함을 수정합니다.
6. `python -m http.server 8000 --directory public` 실행 후 활동 생성 및 계획 배치 기능을 테스트합니다.
7. 작업한 항목만 `.claude/knowledge/phase-checklist.md`에 완료 표시합니다.
