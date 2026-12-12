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
function fixedBlocks(date, settings) {
    const specs = [
        ['수면', 0, settings.wakeTime, '#b7bad5'], ['아침 식사', Math.max(7 * 60, settings.wakeTime), Math.max(7 * 60, settings.wakeTime) + 30, '#d7d4e9'],
        ['점심 식사', 12 * 60, 13 * 60, '#d7d4e9'], ['저녁 식사', 19 * 60, 20 * 60, '#d7d4e9'],
        ['개인위생', 20 * 60, 21 * 60, '#c9d7df'], ['수면', settings.sleepStart, 1440, '#b7bad5']
    ];
    return specs.filter(([, s, e]) => e > s).map(([title, start, end, color], i) => ({ id: `fixed-${date}-${i}`, activityId: 'required', date, start, end, fixed: true, title, color }));
}
const slotBands = { morning: [[7 * 60, 12 * 60]], afternoon: [[12 * 60, 18 * 60]], evening: [[18 * 60, 23 * 60]], any: [] };
function overlaps(a, b) { return a.start < b.end && b.start < a.end; }
function findSlot(blocks, preferred, minutes, settings) {
    const allowedStart = settings.wakeTime;
    const allowedEnd = settings.sleepStart;
    const bands = [...slotBands[preferred], [allowedStart, allowedEnd]];
    for (const [lo, hi] of bands) {
        for (let start = Math.ceil(Math.max(lo, allowedStart) / 30) * 30; start + minutes <= Math.min(hi, allowedEnd); start += 30) {
            const candidate = { start, end: start + minutes };
            if (!blocks.some(block => overlaps(candidate, block)))
                return start;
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
/** Deterministic greedy scheduler: required blocks first; deadline before priority; never double-books. */
function generatePlan(activities, weekStart, settings = DEFAULT_SETTINGS, external = [], mode = 'original', logs = [], carry = {}) {
    const dates = getWeekDates(weekStart);
    const blocks = dates.flatMap(d => fixedBlocks(d, settings));
    for (const item of external) {
        if (!dates.includes(item.date) || item.end <= item.start)
            continue;
        blocks.push({ id: `external-${item.id}`, activityId: 'external', date: item.date, start: item.start, end: item.end, fixed: true, title: item.title, color: '#d1d8df' });
    }
    // Reserve a breathing-space buffer per day, avoiding over-optimistic packed schedules.
    const dailyMinutes = Object.fromEntries(dates.map(d => [d, 0]));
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
        let remain = effectiveTargetMinutes(activity, mode, logs) + Math.min(Math.max(0, carry[activity.id] ?? 0), 120);
        const session = Math.max(30, Math.round(activity.minSessionMinutes / 30) * 30 || 60);
        // At most one session from the activity per day in each pass; retry if time remains.
        let attempts = 0;
        while (remain > 0 && attempts < 75) {
            attempts++;
            const possible = dates.filter(d => !activity.deadline || d <= activity.deadline)
                .filter(d => dailyMinutes[d] < settings.maxWorkMinutes);
            if (!possible.length)
                break;
            possible.sort((a, b) => dailyMinutes[a] - dailyMinutes[b] || a.localeCompare(b));
            let placed = false;
            for (const date of possible) {
                const canSpend = settings.maxWorkMinutes - dailyMinutes[date] - settings.bufferMinutes;
                const duration = Math.min(remain, session, Math.floor(canSpend / 30) * 30);
                if (duration < 30)
                    continue;
                const start = findSlot(blocks.filter(b => b.date === date), activity.preferredSlot, duration, settings);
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
    return { weekStart, blocks: blocks.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start), unplanned, generatedAt: new Date().toISOString(), mode, targetCounts };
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
globalThis.WeeklyPlannerEngine = {progressRatio,DEFAULT_SETTINGS,COLORS,pad,minutesToTime,timeToMinutes,parseLocal,dateKey,addDays,startOfWeek,daysBetween,getWeekDates,deadlineDays,urgencyScore,fixedBlocks,overlaps,findSlot,analyzeEfficiency,recommendedTargets,effectiveTargetMinutes,generatePlan,logCompletion,carryover,notifications};
