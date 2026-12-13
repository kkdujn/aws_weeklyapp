import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
const child=spawn(process.execPath,['mcp/server.mjs'],{cwd:process.cwd(),stdio:['pipe','pipe','pipe']});
let stderr='';child.stderr.on('data',d=>stderr+=d.toString());
const responses=new Map();const rl=createInterface({input:child.stdout});
rl.on('line',line=>{try{const obj=JSON.parse(line);responses.get(obj.id)?.(obj);}catch{/*ignore*/}});
let counter=0;
function call(method,params={}) {return new Promise((resolve,reject)=>{const id=++counter;const timer=setTimeout(()=>{responses.delete(id);reject(new Error(`MCP timeout: ${method}, ${stderr}`));},3500);responses.set(id,msg=>{clearTimeout(timer);responses.delete(id);resolve(msg);});child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');});}
try{
 const init=await call('initialize',{protocolVersion:'2024-11-05',capabilities:{},clientInfo:{name:'test-client',version:'1'}});
 if(init.result?.serverInfo?.name!=='weeklyplanner-project')throw new Error('Initialize failed');
 child.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
 const list=await call('tools/list');if(list.result?.tools?.length!==4)throw new Error('tools/list missing required 4 tools');
 const status=await call('tools/call',{name:'project_status',arguments:{}});if(!status.result?.content?.[0]?.text?.includes('WeeklyPlanner'))throw new Error('status failed');
 const kb=await call('tools/call',{name:'read_knowledge',arguments:{name:'architecture'}});if(!kb.result?.content?.[0]?.text?.includes('HTML'))throw new Error('KB retrieval failed');
 const extension=await call('tools/call',{name:'read_knowledge',arguments:{name:'extension'}});if(!extension.result?.content?.[0]?.text?.includes('Manifest V3'))throw new Error('Extension KB retrieval failed');
 const urgency=await call('tools/call',{name:'score_urgency',arguments:{name:'project',priority:'HIGH',targetHours:20,deadline:'2026-12-16',today:'2026-12-14'}});if(!urgency.result?.content?.[0]?.text?.includes('400'))throw new Error('Urgency check failed');
 const week=await call('tools/call',{name:'preview_week',arguments:{weekStart:'2026-12-14'}});if(!week.result?.content?.[0]?.text?.includes('scheduled'))throw new Error('Week preview failed');
 const calendar=await call('tools/call',{name:'read_knowledge',arguments:{name:'calendar'}});if(!calendar.result?.content?.[0]?.text?.includes('ICS'))throw Error('Calendar KB retrieval failed');
 const review=await call('tools/call',{name:'read_knowledge',arguments:{name:'review-rewards'}});if(!review.result?.content?.[0]?.text?.includes('미수행 시간'))throw Error('Review KB retrieval failed');
 const fixed=await call('tools/call',{name:'preview_week',arguments:{weekStart:'2026-12-14',external:[{id:'test',title:'calendar fixture',date:'2026-12-14',start:540,end:720}]}});const parsed=JSON.parse(fixed.result.content[0].text);if(parsed.external[0]?.id!=='external-test'||parsed.preview.some(b=>b.date==='2026-12-14'&&b.start<720&&b.end>540))throw Error('Calendar preview failed');
 console.log('✅ MCP stdio initialize / tools-list / status / KB / urgency / weekly-preview 통과 (4 tools)');
}finally{rl.close();child.kill();}
