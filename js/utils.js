function getLocalDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseDateLocal(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return new Date();
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return new Date();
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

// n か月後の同じ日。その月に同じ日がなければ月末に丸める（1/31 → 2/28 または 2/29）
function addMonthsClamped(date, n) {
  const y = date.getFullYear();
  const m = date.getMonth() + n;
  const lastDay = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(date.getDate(), lastDay));
}

function formatPaydayDate(workYear, workMonth, payDay) {
  const nextYear = workMonth === 12 ? workYear + 1 : workYear;
  const nextMonth = workMonth === 12 ? 1 : workMonth + 1;
  const maxDay = new Date(nextYear, nextMonth, 0).getDate();
  const clampedDay = Math.min(Number(payDay) || 25, maxDay);
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

function calcShiftDetails(startTime, endTime, job) {
  if (!job || !startTime || !endTime) {
    return { workHours: 0, nightHours: 0, breakMins: 0, transport: 0, pay: 0 };
  }
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if ([sh, sm, eh, em].some(isNaN)) {
    return { workHours: 0, nightHours: 0, breakMins: 0, transport: 0, pay: 0 };
  }
  const startMins = sh * 60 + sm;
  let endMins = eh * 60 + em;
  if (endMins <= startMins) endMins += 1440;
  const totalMins = endMins - startMins;
  if (totalMins <= 0) {
    return { workHours: 0, nightHours: 0, breakMins: 0, transport: 0, pay: 0 };
  }

  const breakMins = job.autoBreak ? (totalMins > 480 ? 60 : totalMins > 360 ? 45 : 0) : 0;
  const netMins = Math.max(0, totalMins - breakMins);

  let rawNightMins = 0;
  for (let m = startMins; m < endMins; m++) {
    const mod = m % 1440;
    if (mod >= 1320 || mod < 300) rawNightMins++;
  }
  const nightMins = totalMins > 0 ? Math.round(rawNightMins * (netMins / totalMins)) : 0;

  const hourly = Number(job.hourlyWage) || 0;
  const transport = Number(job.transportFee) || 0;
  const basePay = (netMins / 60) * hourly;
  const nightExtra = job.nightBonus !== false ? (nightMins / 60) * hourly * 0.25 : 0;
  const pay = Math.round(basePay + nightExtra + transport);

  return {
    workHours: Math.round((netMins / 60) * 100) / 100,
    nightHours: Math.round((nightMins / 60) * 100) / 100,
    breakMins,
    transport,
    pay,
  };
}

function sanitizeEvent(ev, idx = 0) {
  if (!ev || typeof ev !== 'object') return null;
  const safeDate = typeof ev.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ev.date)
    ? ev.date
    : getLocalDateStr();
  const safeEnd = typeof ev.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ev.endDate)
    ? ev.endDate
    : safeDate;
  return {
    id: ev.id || `ev_san_${Date.now()}_${idx}`,
    title: String(ev.title || '無題の予定'),
    date: safeDate,
    endDate: safeEnd < safeDate ? safeDate : safeEnd,
    isAllDay: Boolean(ev.isAllDay),
    startTime: ev.startTime || '',
    endTime: ev.endTime || '',
    color: ev.color || '#3E7B67',
    amount: Number(ev.amount) || 0,
    isExpense: ev.isExpense !== false,
    isShift: Boolean(ev.isShift),
    jobId: ev.jobId || '',
    shiftMeta: ev.shiftMeta || null,
    completed: Boolean(ev.completed),
    memo: ev.memo || '',
    subItems: Array.isArray(ev.subItems) ? ev.subItems : [],
    reminder: ev.reminder || 'none',
    isPinned: Boolean(ev.isPinned),
    groupId: ev.groupId || null,
    isSharedImport: Boolean(ev.isSharedImport),
    sharedBadge: ev.sharedBadge || '',
    subscriptionId: ev.subscriptionId || '',
  };
}
