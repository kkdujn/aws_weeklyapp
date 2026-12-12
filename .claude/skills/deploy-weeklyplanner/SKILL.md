---
name: deploy-weeklyplanner
description: WeeklyPlanner 배포 전 테스트, Vercel 공개 및 QA 절차를 수행합니다.
disable-model-invocation: true
---
# Deploy WeeklyPlanner

1. `.claude/knowledge/deployment.md`와 `.claude/knowledge/phase-checklist.md`를 읽습니다.
2. `node scripts/verify-offline.mjs`를 실행합니다.
3. `node scripts/test-mcp.mjs`로 로컬 MCP 통신을 점검합니다.
4. `python -m http.server 8000 --directory public`에서 7개 주요 화면을 확인합니다.
5. 사용자가 승인한 GitHub/Vercel 계정에서 `Vercel 웹 대시보드`를 실행하거나 Git 연동으로 배포합니다.
6. 실제 공개 URL에서 활동 추가, 배치, 로깅, 주간 추천, localStorage 저장, 모바일 레이아웃을 검증합니다.
7. 개인정보/비밀키가 프론트엔드 번들에 포함되지 않았는지 검사합니다.
8. 실제 URL을 확인한 경우에만 배포 완료로 보고합니다.
