const DEFAULT_SETTINGS = { sleepStart: 23 * 60, wakeTime: 7 * 60, bufferMinutes: 30, maxWorkMinutes: 8 * 60 };
const COLORS = ['#7767e9', '#3199b0', '#ec8c66', '#6b9b71', '#bb76b4', '#5d87d4'];
const priorityPoints = { HIGH: 100, MEDIUM: 50, LOW: 10 };
const pad = (n) => String(n).padStart(2, '0');
function minutesToTime(n) { const m = Math.max(0, Math.min(1440, Math.round(n))); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; }
function timeToMinutes(s) { const [h, m] = s.split(':').map(Number); return h * 60 + m; }
function parseLocal(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); }
function dateKey(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function addDays(iso, days) { const d = parseLocal(iso); d.setDate(d.getDate() + days); return dateKey(d); }
function startOfWeek(iso) { const d = parseLocal(iso); return addDays(iso, -((d.getDay() + 6) % 7)); }
function daysBetween(a, b) { return Math.round((parseLocal(b).getTime() - parseLocal(a).getTime()) / 86400000); }
function getWeekDates(weekStart) { return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)); }
function deadlineDays(deadline, reference) { return deadline ? daysBetween(reference, deadline) : undefined; }
function urgencyScore(a, reference, remainingMinutes) {
    let score = priorityPoints[a.priority];
    if (!a.deadline)
        return score;
    const days = Math.max(1, daysBetween(reference, a.deadline) + 1);
    const dailyHours = (remainingMinutes ?? a.targetHours * 60) / 60 / days;
    if (dailyHours > 2)
        score += 300;
    else if (dailyHours > 1)
        score += 100;
    else if (dailyHours > 0.5)
        score += 50;
    if (daysBetween(reference, a.deadline) < 0)
        score += 400;
    return score;
}
// Legacy API: no automatic lifestyle blocks are generated.
function fixedBlocks() { return []; }
function removeLifestyleBlocks(plan) {
    return {...plan, blocks: plan.blocks.filter(b => b.activityId !== 'required'), conflicts: (plan.conflicts || []).filter(c => !/ (수면|아침 식사|점심 식사|저녁 식사|개인위생): 고정 일정과 충돌하여/.test(c))};
}
// Calendar-day windows: early morning belongs to its actual date.
function wakingWindows(settings) {
 const w=settings.wakeTime, s=settings.sleepStart;
 return s<w?[[w,1440],[0,s]].filter(([a,b])=>b>a):[[w,s]].filter(([a,b])=>b>a);
}
function availableWorkMinutes(date, settings, external) {
 let free=0;
 for(const [lo,hi] of wakingWindows(settings)){
  const intervals=external.filter(b=>b.date===date).map(b=>[Math.max(lo,b.start),Math.min(hi,b.end)]).filter(([s,e])=>e>s).sort((a,b)=>a[0]-b[0]);
  let occupied=0,end=lo;
  for(const [s,e] of intervals){occupied+=Math.max(0,e-Math.max(s,end));end=Math.max(end,e);}
  free+=hi-lo-occupied;
 }
 return Math.max(0,Math.min(settings.maxWorkMinutes,free-settings.bufferMinutes));
}
const slotBands = { morning: [[7 * 60, 12 * 60]], afternoon: [[12 * 60, 18 * 60]], evening: [[18 * 60, 24 * 60],[0,6*60]], any: [] };
function overlaps(a, b) { return a.start < b.end && b.start < a.end; }
function findSlot(blocks, preferred, minutes, settings, step=30) {
 const windows=wakingWindows(settings);
 const bands=[...(slotBands[preferred]||[]),...windows];
 for(const [lo,hi] of bands) for(const [wlo,whi] of windows){
  for(let start=Math.ceil(Math.max(lo,wlo,settings.notBefore??0)/step)*step;start+minutes<=Math.min(hi,whi);start+=step){
   if(!blocks.some(b=>overlaps({start,end:start+minutes},b)))return start;
  }
 }
 return undefined;
}
function progressRatio(log, planned) {
    if (!log) return 0;
    if (Number.isFinite(log.progressPercent)) return Math.max(0, Math.min(1, log.progressPercent / 100));
    if (log.completed) return 1;
    return Math.max(0, (log.actualMinutes || 0) / Math.max(1, planned));
}
function analyzeEfficiency(activities, logs) {
    return activities.map(a => {
        const relevant = logs.filter(l => l.activityId === a.id && l.plannedMinutes > 0);
        const planned = relevant.reduce((s, l) => s + l.plannedMinutes, 0);
        const actual = relevant.reduce((s, l) => s + Math.max(0, l.actualMinutes), 0);
        const achievedCount = relevant.reduce((s, l) => s + (l.actualCount ?? 0), 0);
        // Count-based plans: expected count is prorated by logged scheduled minutes / weekly minutes.
        const expectedCount = a.targetCount ? relevant.reduce((sum,l)=>sum+(l.expectedCount??a.targetCount*l.plannedMinutes/Math.max(1,a.targetHours*60)),0) : undefined;
        const ratio = expectedCount && expectedCount > 0 ? achievedCount / expectedCount : (planned ? relevant.reduce((s,l)=>s+l.plannedMinutes*progressRatio(l,l.plannedMinutes),0) / planned : 0);
        return { activityId: a.id, planned, actual, ratio: Math.max(0, ratio), sampleCount: relevant.length, targetCount: expectedCount, achievedCount: a.targetCount ? achievedCount : undefined };
    });
}
function recommendedTargets(target, ratio) {
    const r = Math.max(0.35, Math.min(1, ratio));
    return { conservative: Math.round(target * r * 0.85 * 10) / 10, realistic: Math.round(target * r * 10) / 10, challenging: Math.round(target * Math.min(1.15, r + 0.15) * 10) / 10 };
}
function effectiveTargetMinutes(a, mode, history) {
    if (mode === 'original' || a.targetCount)
        return Math.round(a.targetHours * 60);
    const stat = analyzeEfficiency([a], history)[0];
    if (stat.sampleCount < 2)
        return Math.round(a.targetHours * 60); // too few samples to adjust
    const range = recommendedTargets(a.targetHours, stat.ratio);
    return Math.max(30, Math.round(range[mode] * 60));
}
/** Deterministic greedy scheduler: external blocks first; deadline before priority; never double-books. */
function generatePlan(activities, weekStart, settings = DEFAULT_SETTINGS, external = [], mode = 'original', logs = [], carry = {}, preserved = [], options = {}) {
    const dates = getWeekDates(weekStart);
    const blocks = [];
    const conflicts = [];
    for (const item of external) {
        if (!dates.includes(item.date) || item.end <= item.start)
            continue;
        blocks.push({ id: `external-${item.id}`, activityId: 'external', date: item.date, start: item.start, end: item.end, fixed: true, title: item.title, color: '#d1d8df' });
    }
    for(let i=0;i<blocks.length;i++) for(let j=i+1;j<blocks.length;j++) if(blocks[i].date===blocks[j].date&&overlaps(blocks[i],blocks[j])) conflicts.push(`${blocks[i].date} ${blocks[i].title} / ${blocks[j].title}: 고정 일정끼리 겹칩니다.`);
    // Imported/external time is immutable. Keep recorded activity history even if a newly imported event overlaps it.
    for (const b of preserved.filter(b=>dates.includes(b.date)&&!b.fixed)) {
        if(blocks.some(x=>x.date===b.date&&overlaps(x,b))) conflicts.push(`${b.date} ${b.title}: 기존 수행 기록과 고정 일정이 겹칩니다.`);
        blocks.push(b);
    }
    // Reserve a breathing-space buffer per day, avoiding over-optimistic packed schedules.
    const dailyMinutes = Object.fromEntries(dates.map(d => [d, preserved.filter(b=>b.date===d&&!b.fixed).reduce((sum,b)=>sum+b.end-b.start,0)]));
    const unplanned = {};
    const targetCounts = {};
    for (const activity of activities) {
        if (!activity.targetCount)
            continue;
        const stat = analyzeEfficiency([activity], logs)[0];
        const suggested = recommendedTargets(activity.targetCount, stat.ratio);
        targetCounts[activity.id] = mode === 'original' || stat.sampleCount < 2
            ? activity.targetCount : Math.max(1, Math.round(suggested[mode]));
    }
    const sorted = [...activities].sort((a, b) => urgencyScore(b, weekStart) - urgencyScore(a, weekStart));
    for (const activity of sorted) {
        let remain = (options.targets?.[activity.id] ?? (effectiveTargetMinutes(activity, mode, logs) + Math.min(Math.max(0, carry[activity.id] ?? 0), 120))) - preserved.filter(b=>b.activityId===activity.id&&dates.includes(b.date)).reduce((sum,b)=>sum+b.end-b.start,0);
        const session = Math.max(30, Math.round(activity.minSessionMinutes / 30) * 30 || 60);
        // At most one session from the activity per day in each pass; retry if time remains.
        let attempts = 0;
        while (remain > 0 && attempts < 500) {
            attempts++;
            const possible = dates.filter(d => !activity.deadline || d <= activity.deadline)
                .filter(d => dailyMinutes[d] < availableWorkMinutes(d,settings,external) && (!options.fromDate || d >= options.fromDate) && (!options.toDate || d <= options.toDate));
            if (!possible.length)
                break;
            possible.sort((a, b) => dailyMinutes[a] - dailyMinutes[b] || a.localeCompare(b));
            let placed = false;
            for (const date of possible) {
                const canSpend = availableWorkMinutes(date,settings,external) - dailyMinutes[date];
                let duration = Math.min(remain, session, Math.floor(canSpend / 30) * 30);
                if (duration < 1) duration=Math.min(remain,session,canSpend);
                if(duration<1)continue;
                const dayBlocks=blocks.filter(b=>b.date===date), daySettings=date===options.fromDate?{...settings,notBefore:options.fromMinute||0}:settings;
                let start=findSlot(dayBlocks,activity.preferredSlot,duration,daySettings);
                if(start===undefined){for(let n=Math.min(duration,30);n>=Math.min(15,remain,canSpend);n--){start=findSlot(dayBlocks,activity.preferredSlot,n,daySettings,1);if(start!==undefined){duration=n;break;}}}
                if (start === undefined)
                    continue;
                blocks.push({ id: `plan-${date}-${activity.id}-${start}`, activityId: activity.id, date, start, end: start + duration, fixed: false, title: activity.name, color: activity.color });
                dailyMinutes[date] += duration;
                remain -= duration;
                placed = true;
                break;
            }
            if (!placed)
                break;
        }
        if (remain > 0)
            unplanned[activity.id] = remain;
    }
    return { weekStart, blocks: blocks.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start), unplanned, conflicts, carry, generatedAt: new Date().toISOString(), mode, targetCounts, customTargets:options.targets, transferred:options.transferred };
}
function logCompletion(plan, logs) {
    const flexible = plan.blocks.filter(b => !b.fixed);
    const planned = flexible.reduce((s, b) => s + b.end - b.start, 0);
    const byId = new Map(logs.map(l => [l.blockId, l]));
    const actual = flexible.reduce((s,b)=>s+Math.max(0,byId.get(b.id)?.actualMinutes??0),0);
    const achieved = flexible.reduce((s,b)=>s+(b.end-b.start)*Math.min(1,progressRatio(byId.get(b.id),b.end-b.start)),0);
    return { planned, actual, rate: planned ? Math.round(achieved / planned * 100) : 0, logged: flexible.filter(b => byId.has(b.id)).length, total: flexible.length };
}
function carryover(plan, logs) {
    const logMap = new Map(logs.map(l => [l.blockId, l]));
    const result = {};
    for (const block of plan.blocks.filter(b => !b.fixed)) {
        const needed = block.end - block.start;
        const actual = needed * Math.min(1, progressRatio(logMap.get(block.id),needed));
        result[block.activityId] = (result[block.activityId] ?? 0) + Math.max(0, needed - actual);
    }
    return result;
}
function notifications(activities, today) {
    return activities.flatMap(a => {
        if (!a.deadline)
            return [];
        const days = daysBetween(today, a.deadline);
        if (days > 7 || days < 0)
            return [];
        const message = days === 0 ? '오늘 마감입니다. 완료 가능 여부를 확인하세요.' : days <= 2 ? `D-${days} · 마감 임박! 남은 작업을 확인하세요.` : days <= 3 ? 'D-3 · 일정 조정이 필요할 수 있습니다.' : days <= 5 ? 'D-5 · 작업 시간을 확보하세요.' : 'D-7 · 이번 주 계획에 포함하세요.';
        return [{ id: `notice-${a.id}-${days}`, activityId: a.id, days, message, level: (days <= 1 ? 'critical' : days <= 3 ? 'warning' : 'notice') }];
    }).sort((a, b) => a.days - b.days);
}

// Shared in browsers (classic script) and Node.js (MCP/tests); no npm or bundling required.
globalThis.WeeklyPlannerEngine = {removeLifestyleBlocks,availableWorkMinutes,progressRatio,DEFAULT_SETTINGS,COLORS,pad,minutesToTime,timeToMinutes,parseLocal,dateKey,addDays,startOfWeek,daysBetween,getWeekDates,deadlineDays,urgencyScore,fixedBlocks,overlaps,findSlot,analyzeEfficiency,recommendedTargets,effectiveTargetMinutes,generatePlan,logCompletion,carryover,notifications};

function reviewWeek(activities, plan, logs) {
 const byId=new Map(logs.map(l=>[l.blockId,l]));
 return activities.map(a=>{const blocks=plan.blocks.filter(b=>!b.fixed&&b.activityId===a.id);const planned=blocks.reduce((s,b)=>s+b.end-b.start,0);const actual=blocks.reduce((s,b)=>s+Math.max(0,byId.get(b.id)?.actualMinutes||0),0);const missing=blocks.reduce((s,b)=>s+Math.max(0,b.end-b.start-(byId.get(b.id)?.actualMinutes||0)-(plan.transferred?.[b.id]||0)),0)+(plan.unplanned?.[a.id]||0);return {id:a.id,name:a.name,base:Math.round(a.targetHours*60),planned:planned+(plan.unplanned?.[a.id]||0),actual,missing,recorded:blocks.filter(b=>byId.has(b.id)).length};});
}
function adaptiveTarget(r){const base=Math.max(0,Math.round(r.base));if(!r.recorded)return base;const actual=Math.max(0,Number(r.actual)||0);return Math.min(base,Math.max(Math.ceil(base*0.7),Math.ceil((base+actual)/2)));}
function nextTargets(rows, choices){return Object.fromEntries(rows.map(r=>[r.id,choices[r.id]==='carry'?r.base+r.missing:choices[r.id]==='adaptive'?adaptiveTarget(r):r.base]));}
function rescheduleRemaining(activities,plan,logs,settings,external,now,scope='week'){
 const date=dateKey(now),minute=now.getHours()*60+now.getMinutes(), logged=new Map(logs.map(l=>[l.blockId,l]));
 const past=b=>b.date<date||(b.date===date&&b.start<=minute);
 const preserved=plan.blocks.filter(b=>!b.fixed&&(past(b)||logged.has(b.id)||(scope==='today'&&b.date!==date)));
 const transferred={...plan.transferred};
 const targets={};for(const a of activities){const blocks=plan.blocks.filter(b=>!b.fixed&&b.activityId===a.id);targets[a.id]=blocks.reduce((sum,b)=>sum+b.end-b.start,0)+(plan.unplanned?.[a.id]||0);if(scope==='week')for(const b of preserved.filter(b=>b.activityId===a.id&&past(b)&& (b.date<date||b.end<=minute||logged.has(b.id)))){const missing=Math.max(0,b.end-b.start-(logged.get(b.id)?.actualMinutes||0)-(transferred[b.id]||0));targets[a.id]+=missing;transferred[b.id]=(transferred[b.id]||0)+missing;}}
 const result=generatePlan(activities,plan.weekStart,settings,external,plan.mode,logs,plan.carry,preserved,{targets,fromDate:date,fromMinute:minute,toDate:scope==='today'?date:undefined});result.transferred=transferred;return {...result,capacityReduced:plan.capacityReduced,capacityDecision:plan.capacityDecision,incomingCapacity:plan.incomingCapacity};
}
Object.assign(globalThis.WeeklyPlannerEngine,{reviewWeek,adaptiveTarget,nextTargets,rescheduleRemaining});

// Display-only grouping: retain original IDs and logs for each session.
function displaySessions(blocks){
 const groups=[];
 for(const b of [...blocks].sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start||a.end-b.end)){
  const last=groups.at(-1);
  if(last&&!last.fixed&&!b.fixed&&last.activityId===b.activityId&&last.date===b.date&&last.end===b.start){last.end=b.end;last.sessionIds.push(b.id);}
  else groups.push({...b,sessionIds:[b.id]});
 }
 return groups;
}
Object.assign(globalThis.WeeklyPlannerEngine,{displaySessions});

// Reduce only the portion that cannot fit, preserving the base activity goals.
function resolveCapacity(plan, activities){
 const reduced={...(plan.capacityReduced||{})},targets={...plan.customTargets};
 for(const a of activities){const missing=plan.unplanned?.[a.id]||0;if(!missing)continue;const allocated=plan.blocks.filter(b=>!b.fixed&&b.activityId===a.id).reduce((n,b)=>n+b.end-b.start,0);targets[a.id]=allocated;reduced[a.id]=(reduced[a.id]||0)+missing;}
 return {...plan,customTargets:targets,capacityReduced:reduced,unplanned:{}};
}
Object.assign(globalThis.WeeklyPlannerEngine,{resolveCapacity});
