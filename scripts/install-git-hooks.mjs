import {execFileSync} from 'node:child_process';
try {execFileSync('git',['rev-parse','--is-inside-work-tree'],{stdio:'ignore'});}catch {console.error('Git 저장소가 없습니다. 먼저 git init을 실행하세요.');process.exit(1);}
execFileSync('git',['config','core.hooksPath','.githooks']);
console.log('✅ Git pre-commit hook 등록 완료: .githooks/pre-commit');
