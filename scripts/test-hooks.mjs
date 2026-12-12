import {spawnSync} from 'node:child_process';
import path from 'node:path';
const root=process.cwd();
const body=JSON.stringify({tool_name:'Write',hook_event_name:'PostToolUse',tool_input:{file_path:path.join(root,'public/js/engine.js')}});
const result=spawnSync(process.execPath,['.claude/hooks/post-write.cjs'],{cwd:root,env:{...process.env,CLAUDE_PROJECT_DIR:root},input:body,encoding:'utf8',timeout:60000});
if(result.status!==0){console.error(result.stderr||result.stdout);process.exit(1);}
if(!result.stdout.includes('통과'))throw Error('Hook did not report test passing');
console.log('✅ Claude Code PostToolUse hook JSON 입력 → 자동 테스트 실행 통과');
