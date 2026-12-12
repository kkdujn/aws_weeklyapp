# Deployment Knowledge Base
- public/index.html 직접 열기 또는 `python -m http.server 8000 --directory public`.
- 개발 검증: `node scripts/verify-offline.mjs` (Node 22, npm 불필요).
- GitHub Pages: public 내부 파일을 배포 저장소 루트에 업로드하고 Settings > Pages > main / root 선택.
- Vercel 대안: Other, 설치 및 빌드 명령 없음, output public.
- 공개 URL에서 활동 추가, 배치, 로깅, 저장, 모바일 UI 확인. 실제 확인 전 배포 완료 주장 금지.
- localStorage는 브라우저별 독립적이며 MCP는 로컬 개발 도구이다.
