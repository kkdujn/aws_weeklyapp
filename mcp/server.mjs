/** Real MCP JSON-RPC stdio server; no mock URLs, no credentials or database exposure. */
import {createInterface} from 'node:readline';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import '../public/js/engine.js';
const {generatePlan,urgencyScore,DEFAULT_SETTINGS,startOfWeek,dateKey}=globalThis.WeeklyPlannerEngine;
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const kbNames=['architecture','coding-guidelines','phase-checklist','algorithms','deployment','extension','calendar','review-rewards'];
const tools=[
  {name:'project_status',description:'Check which WeeklyPlanner project documentation and dev automation are present.',inputSchema:{type:'object',properties:{},additionalProperties:false}},
  {name:'read_knowledge',description:'Read an approved WeeklyPlanner Knowledge Base document (no arbitrary file access).',inputSchema:{type:'object',properties:{name:{type:'string',enum:kbNames}},required:['name'],additionalProperties:false}},
  {name:'score_urgency',description:'Compute deadline-driven priority for an activity using the real scheduling engine.',inputSchema:{type:'object',properties:{name:{type:'string'},priority:{type:'string',enum:['HIGH','MEDIUM','LOW']},targetHours:{type:'number'},deadline:{type:'string'},today:{type:'string'}},required:['name','priority','targetHours','today'],additionalProperties:false}},
  {name:'preview_week',description:'Generate a weekly plan from sample activities, to verify scheduler and MCP together.',inputSchema:{type:'object',properties:{weekStart:{type:'string'},external:{type:'array',items:{type:'object',properties:{id:{type:'string'},title:{type:'string'},date:{type:'string'},start:{type:'integer',minimum:0,maximum:1439},end:{type:'integer',minimum:1,maximum:1440}},required:['id','title','date','start','end'],additionalProperties:false}}},additionalProperties:false}}
];
function send(obj){process.stdout.write(JSON.stringify(obj)+'\n');}
function toolResult(value){return {content:[{type:'text',text:typeof value==='string'?value:JSON.stringify(value,null,2)}]};}
function handle(req){
  const {id,method,params={}}=req;
  if(method==='notifications/initialized'||id===undefined)return;
  if(method==='initialize'){send({jsonrpc:'2.0',id,result:{protocolVersion:params.protocolVersion||'2024-11-05',capabilities:{tools:{}},serverInfo:{name:'weeklyplanner-project',version:'0.1.0'}}});return;}
  if(method==='ping'){send({jsonrpc:'2.0',id,result:{}});return;}
  if(method==='tools/list'){send({jsonrpc:'2.0',id,result:{tools}});return;}
  if(method==='tools/call'){
    const name=params.name;const a=params.arguments||{};
    try{
      let result;
      if(name==='project_status')result={name:'WeeklyPlanner',app:'Static HTML+CSS+JavaScript (no npm)',automation:{hook:existsSync(path.join(root,'.claude/settings.json')),skills:existsSync(path.join(root,'.claude/skills/weeklyplanner-init/SKILL.md')),mcp:true,kb:kbNames.filter(n=>existsSync(path.join(root,`.claude/knowledge/${n}.md`)))} };
      else if(name==='read_knowledge') {if(!kbNames.includes(a.name))throw Error('Unknown KB document');result=readFileSync(path.join(root,'.claude/knowledge',a.name+'.md'),'utf8');}
      else if(name==='score_urgency') {const score=urgencyScore({id:'example',name:a.name,targetHours:a.targetHours,priority:a.priority,deadline:a.deadline,preferredSlot:'any',minSessionMinutes:60,color:'#7767e9'},a.today);result={activity:a.name,urgencyScore:score};}
      else if(name==='preview_week') {const sample=JSON.parse(readFileSync(path.join(root,'fixtures/demo-activities.json'),'utf8'));const week=a.weekStart||startOfWeek(dateKey(new Date()));const plan=generatePlan(sample,week,DEFAULT_SETTINGS,a.external||[]);result={week,scheduled:plan.blocks.filter(b=>!b.fixed).length,unplanned:plan.unplanned,conflicts:plan.conflicts,external:plan.blocks.filter(b=>b.activityId==='external'),preview:plan.blocks.filter(b=>!b.fixed).slice(0,8)};}
      else throw Error(`Unknown tool: ${name}`);
      send({jsonrpc:'2.0',id,result:toolResult(result)});
    }catch(err){send({jsonrpc:'2.0',id,result:{...toolResult(err instanceof Error?err.message:String(err)),isError:true}});}
    return;
  }
  send({jsonrpc:'2.0',id,error:{code:-32601,message:`Method not found: ${method}`}});
}
const rl=createInterface({input:process.stdin,crlfDelay:Infinity});
rl.on('line',line=>{try{handle(JSON.parse(line));}catch(err){send({jsonrpc:'2.0',id:null,error:{code:-32700,message:err instanceof Error?err.message:String(err)}});}});
