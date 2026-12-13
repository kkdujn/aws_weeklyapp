/* File-only calendar exchange. No Google credentials or network calls. */
(() => {
'use strict';
const E=globalThis.WeeklyPlannerEngine;
const decode=s=>s.replace(/\\([nN,;\\])/g,(_,c)=>c.toLowerCase()==='n'?'\n':c);
const escape=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
const dayCode=['SU','MO','TU','WE','TH','FR','SA'];
function dateValue(p){
 const m=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(p.value);
 if(!m)throw Error('지원하지 않는 날짜 형식');
 const [,y,mo,d,h='00',mi='00',s='00',z]=m; const day=`${y}-${mo}-${d}`, time=+h*60 + +mi;
 if(E.dateKey(E.parseLocal(day))!==day||+h>23||+mi>59||+s>59)throw Error('잘못된 날짜');
 const allDay=!m[4], zone=p.params.TZID?.replace(/^"|"$/g,'');
 let instant;
 if(z) instant=new Date(`${day}T${h}:${mi}:${s}Z`);
 else if(zone&&!allDay){
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const desired=Date.UTC(+y,+mo-1,+d,+h,+mi,+s); let guess=desired;
  for(let i=0;i<4;i++){const parts=Object.fromEntries(fmt.formatToParts(new Date(guess)).map(x=>[x.type,x.value]));const shown=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second);guess+=desired-shown;}
  instant=new Date(guess);
 } else instant=new Date(+y,+mo-1,+d,+h,+mi,+s);
 return {day,time,instant,allDay,raw:p};
}
function occurrence(p,day){return dateValue({...p,value:day.replace(/-/g,'')+p.value.slice(8)});}
function properties(text){
 const events=[];let event=null,depth=0;
 for(const line of text.replace(/\r?\n[ \t]/g,'').split(/\r?\n/)){
  if(line==='BEGIN:VEVENT'){event=[];depth=0;continue;}
  if(line==='END:VEVENT'){if(event)events.push(event);event=null;continue;}
  if(!event)continue;if(line.startsWith('BEGIN:')){depth++;continue;}if(line.startsWith('END:')){depth--;continue;}if(depth)continue;
  const i=line.indexOf(':');if(i<0)continue;const [name,...params]=line.slice(0,i).split(';');event.push({name:name.toUpperCase(),params:Object.fromEntries(params.map(x=>{const k=x.indexOf('=');return [x.slice(0,k).toUpperCase(),x.slice(k+1)];})),value:line.slice(i+1)});
 }
 return events;
}
function importWeek(text,week){
 if(!text.includes('BEGIN:VCALENDAR')||!text.includes('END:VCALENDAR'))throw Error('올바른 ICS 파일이 아닙니다.');
 const endWeek=E.addDays(week,7), events=properties(text), blocks=[],warnings=[];
 const overrides=new Set(events.filter(a=>a.some(p=>p.name==='RECURRENCE-ID')).map(a=>{const get=n=>a.find(p=>p.name===n);try{return `${get('UID')?.value}|${dateValue(get('RECURRENCE-ID')).instant.getTime()}`;}catch{return '';}}));
 for(const ev of events){const get=n=>ev.find(p=>p.name===n), title=decode(get('SUMMARY')?.value||'외부 일정'), uid=get('UID')?.value||title;
  if(get('STATUS')?.value==='CANCELLED'||get('TRANSP')?.value==='TRANSPARENT'||uid.endsWith('@weeklyplanner'))continue;
  try{
   const start=dateValue(get('DTSTART')), end=get('DTEND')?dateValue(get('DTEND')):null;
   if(get('DURATION')||get('RDATE'))throw Error('DURATION/RDATE 일정은 지원하지 않습니다');
   const length=end?end.instant-start.instant:start.allDay?86400000:0;
   if(length<=0)throw Error('종료 시간이 없거나 잘못되었습니다');
   const excluded=new Set(ev.filter(p=>p.name==='EXDATE').flatMap(p=>p.value.split(',').map(value=>dateValue({...p,value}).instant.getTime())));
   const emit=(s,e)=>{if(excluded.has(s.instant.getTime())||(!get('RECURRENCE-ID')&&overrides.has(`${uid}|${s.instant.getTime()}`)))return;
    for(const date of E.getWeekDates(week)){const lo=E.parseLocal(date);lo.setHours(0,0,0,0);const hi=E.parseLocal(E.addDays(date,1));hi.setHours(0,0,0,0);if(e<=lo||s.instant>=hi)continue;
     const from=s.instant<=lo?0:s.instant.getHours()*60+s.instant.getMinutes();const to=e>=hi?1440:Math.ceil(e.getHours()*60+e.getMinutes()+e.getSeconds()/60);
     if(to>from)blocks.push({id:'ics:'+JSON.stringify([uid,s.instant.toISOString(),date]),source:'calendar',title,date,start:from,end:to});
    }
   };
   const rr=get('RRULE');if(!rr){emit(start,end?.instant||new Date(start.instant.getTime()+length));continue;}
   const rule=Object.fromEntries(rr.value.split(';').map(x=>x.split('=')));
   if(!['DAILY','WEEKLY'].includes(rule.FREQ)||Object.keys(rule).some(k=>!['FREQ','INTERVAL','BYDAY','COUNT','UNTIL','WKST'].includes(k))||rule.BYDAY?.split(',').some(x=>!dayCode.includes(x))||rule.WKST&&rule.WKST!=='MO')throw Error('복잡한 반복 규칙은 지원하지 않습니다');
   const interval=Number(rule.INTERVAL||1), count=Number(rule.COUNT||Infinity);if(!Number.isInteger(interval)||interval<1||count<1)throw Error('잘못된 반복 규칙');
   const until=rule.UNTIL?dateValue({value:rule.UNTIL,params:rule.UNTIL.endsWith('Z')?{}:start.raw.params}):null;
   const days=rule.BYDAY?.split(',')||[dayCode[E.parseLocal(start.day).getDay()]];
   let n=0, steps=0;
   for(let date=start.day;date<E.addDays(endWeek,1);date=E.addDays(date,1)){
    if(++steps>40000)throw Error('반복 일정 기간이 너무 깁니다');
    const delta=E.daysBetween(start.day,date), weeks=E.daysBetween(E.startOfWeek(start.day),E.startOfWeek(date))/7, code=dayCode[E.parseLocal(date).getDay()];
    if(rule.FREQ==='DAILY'?(delta%interval!==0||rule.BYDAY&&!days.includes(code)):(weeks%interval!==0||!days.includes(code)))continue;
    const s=occurrence(start.raw,date);if(until&&(until.allDay?date>until.day:s.instant>until.instant))break;if(++n>count)break;
    const e=end?occurrence(end.raw,E.addDays(date,E.daysBetween(start.day,end.day))).instant:new Date(s.instant.getTime()+length);emit(s,e);
   }
  }catch(err){warnings.push(`${title}: ${err.message}`);}
 }
 return {blocks:[...new Map(blocks.map(b=>[b.id,b])).values()],warnings};
}
function localStamp(date,minutes){const d=E.parseLocal(date);d.setHours(0,minutes,0,0);return d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');}
function ownBlocks(plan){return plan.blocks.filter(b=>!b.fixed);}
function exportWeek(plan){const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//WeeklyPlanner//KO','CALSCALE:GREGORIAN',...ownBlocks(plan).flatMap(b=>['BEGIN:VEVENT',`UID:${escape(b.id)}@weeklyplanner`,`DTSTAMP:${stamp}`,`DTSTART:${localStamp(b.date,b.start)}`,`DTEND:${localStamp(b.date,b.end)}`,`SUMMARY:${escape(b.title)}`,'END:VEVENT']),'END:VCALENDAR',''].join('\r\n');}
function googleUrl(b){return 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:b.title,dates:`${localStamp(b.date,b.start)}/${localStamp(b.date,b.end)}`});}
function replaceWeek(existing,blocks,week){const dates=E.getWeekDates(week);return [...existing.filter(b=>b.source!=='calendar'||!dates.includes(b.date)),...blocks];}
globalThis.WeeklyPlannerCalendar={importWeek,exportWeek,googleUrl,ownBlocks,replaceWeek};
})();
