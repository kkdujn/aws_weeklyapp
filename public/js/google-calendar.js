(() => {
'use strict';
const E=globalThis.WeeklyPlannerEngine;
const clientId='671709265325-ittt242u3mg77os58bqilh77l8h784vi.apps.googleusercontent.com';
const scope='https://www.googleapis.com/auth/calendar.events.readonly';
let token='', expires=0;
function authorize(){return new Promise((resolve,reject)=>{
 if(!globalThis.google?.accounts?.oauth2){reject(Error('Google 인증 스크립트를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침하세요.'));return;}
 const client=google.accounts.oauth2.initTokenClient({client_id:clientId,scope,include_granted_scopes:false,callback:r=>{if(r.error||!r.access_token){reject(Error(r.error_description||r.error||'인증 실패'));return;}if(!google.accounts.oauth2.hasGrantedAllScopes(r,scope)){reject(Error('캘린더 읽기 권한이 필요합니다.'));return;}token=r.access_token;expires=Date.now()+Number(r.expires_in||3600)*1000;resolve();},error_callback:e=>reject(Error(e.type||'인증 창 오류'))});
 client.requestAccessToken({prompt:'select_account'});
});}
function connected(){return !!token&&Date.now()<expires-30000;}
function disconnect(){if(token)google.accounts.oauth2.revoke(token,()=>{});token='';expires=0;}
function convert(items,week){const blocks=[];for(const event of items){if(event.status==='cancelled'||event.transparency==='transparent'||event.attendees?.some(a=>a.self&&a.responseStatus==='declined'))continue;
 const allDay=!!event.start?.date; const start=allDay?E.parseLocal(event.start.date):new Date(event.start?.dateTime);const end=allDay?E.parseLocal(event.end?.date):new Date(event.end?.dateTime);if(allDay){start.setHours(0,0,0,0);end.setHours(0,0,0,0);}if(!Number.isFinite(+start)||!Number.isFinite(+end)||end<=start)throw Error('잘못된 Google 일정 시간');
 for(const date of E.getWeekDates(week)){const lo=E.parseLocal(date),hi=E.parseLocal(E.addDays(date,1));lo.setHours(0,0,0,0);hi.setHours(0,0,0,0);if(end<=lo||start>=hi)continue;const from=start<=lo?0:start.getHours()*60+start.getMinutes(),to=end>=hi?1440:Math.ceil(end.getHours()*60+end.getMinutes()+end.getSeconds()/60);if(to>from)blocks.push({id:'google:'+JSON.stringify([event.id,date]),source:'calendar',title:event.summary||'Google 일정',date,start:from,end:to});}}
 return [...new Map(blocks.map(b=>[b.id,b])).values()];}
async function fetchWeek(week){if(!connected())await authorize();const lo=E.parseLocal(week),hi=E.parseLocal(E.addDays(week,7));lo.setHours(0,0,0,0);hi.setHours(0,0,0,0);const params=new URLSearchParams({timeMin:lo.toISOString(),timeMax:hi.toISOString(),singleEvents:'true',showDeleted:'false',maxResults:'2500',orderBy:'startTime'});const items=[];do{const r=await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?'+params,{headers:{Authorization:'Bearer '+token}});if(!r.ok){if(r.status===401){token='';expires=0;}throw Error(`Google Calendar 조회 실패 (${r.status})`);}const data=await r.json();items.push(...(data.items||[]));if(!data.nextPageToken)break;params.set('pageToken',data.nextPageToken);}while(true);return convert(items,week);}
globalThis.WeeklyPlannerGoogle={fetchWeek,convert,connected,disconnect};
})();
