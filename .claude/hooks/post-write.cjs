// Claude Code PostToolUse — executes after Claude Write/Edit, not a generic editor save.
const fs=require('node:fs');const path=require('node:path');const {spawnSync}=require('node:child_process');
let input={};try{input=JSON.parse(fs.readFileSync(0,'utf8'));}catch{}
const root=process.env.CLAUDE_PROJECT_DIR||path.resolve(__dirname,'../..');
const touched=input.tool_input?.file_path||input.tool_input?.path||'';
if(!/\.(js|mjs|cjs|html|css|json)$/i.test(touched)||!path.resolve(touched).startsWith(path.resolve(root)+path.sep))process.exit(0);
const result=spawnSync(process.execPath,[...(touched.includes('extension')?['scripts/verify-extension.mjs']:['--test','tests/engine.test.mjs','tests/review.test.mjs'])],{cwd:root,encoding:'utf8',timeout:60000});
const event=`${new Date().toISOString()} ${input.tool_name||'Write'} ${path.relative(root,touched)} ${result.status===0?'PASS':'FAIL'}\n`;
try{fs.appendFileSync(path.join(root,'.claude','hook.log'),event);}catch{}
if(result.status!==0){process.stderr.write(`[WeeklyPlanner Hook] 테스트 실패\n${result.stderr||result.stdout}\n`);process.exit(2);}
process.stdout.write('[WeeklyPlanner Hook] npm 없는 테스트 자동 실행 통과\n');
