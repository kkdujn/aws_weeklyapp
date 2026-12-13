/** Verify a no-npm WeeklyPlanner release with the Node.js standard library. */
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
const commands=[
 ['Extension checks',['scripts/verify-extension.mjs']],
 ['JavaScript syntax (scheduler)',['--check','public/js/engine.js']],
 ['JavaScript syntax (browser app)',['--check','public/js/app.js']],
 ['Google Calendar syntax',['--check','public/js/google-calendar.js']],
 ['Calendar syntax',['--check','public/js/calendar.js']],
 ['Unit tests',['--test','tests/engine.test.mjs','tests/extension-recorded.test.mjs','tests/calendar.test.mjs','tests/review.test.mjs']],
 ['Claude Hook smoke test',['scripts/test-hooks.mjs']],
 ['MCP JSON-RPC smoke test',['scripts/test-mcp.mjs']]
];
for(const [name,args] of commands){const r=spawnSync(process.execPath,args,{cwd:process.cwd(),encoding:'utf8',timeout:60000});console.log(`\n===== ${name} =====\n${r.stdout}`);if(r.status!==0){console.error(r.stderr);process.exit(r.status||1);}}
for(const file of ['.claude/settings.json','.mcp.json','vercel.json'])JSON.parse(readFileSync(file,'utf8'));
for(const file of ['public/index.html','public/styles.css','public/js/engine.js','public/js/app.js','.claude/skills/weeklyplanner-init/SKILL.md','.claude/skills/activity-logging-dev/SKILL.md','.claude/skills/efficiency-analysis-dev/SKILL.md','.claude/skills/deploy-weeklyplanner/SKILL.md','CLAUDE.md','.claude/knowledge/architecture.md','.claude/knowledge/coding-guidelines.md','.claude/knowledge/algorithms.md','.claude/knowledge/deployment.md','.githooks/pre-commit'])if(!existsSync(file))throw Error(`Missing ${file}`);
const html=readFileSync('public/index.html','utf8');for(const ref of ['./styles.css','./js/engine.js','./js/calendar.js','./js/app.js'])if(!html.includes(ref))throw Error(`HTML asset missing ${ref}`);
console.log('\n✅ no-npm checks passed (browser interactions require manual browser QA).');
