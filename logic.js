// Pure challenge maths. Dates are 'YYYY-MM-DD' strings (local calendar days).
(function (root) {
  const DAY = 86400000;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const fmt = (ms) => new Date(ms).toISOString().slice(0, 10);
  const addDays = (s, n) => fmt(parse(s) + n * DAY);
  const dayNumber = (start, date) => Math.round((parse(date) - parse(start)) / DAY) + 1; // start day = 1
  const todayStr = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // state: { goal, start, days, log: { date: reps } }
  function stats(state, today) {
    const { goal, start, days, log } = state;
    const total = Object.values(log).reduce((a, b) => a + b, 0);
    const elapsed = Math.max(0, Math.min(days, dayNumber(start, today)));
    const targetPace = goal / days;
    const shouldBe = targetPace * elapsed;
    const ahead = total - shouldBe;
    const avg = elapsed ? total / elapsed : 0;
    const remaining = Math.max(0, goal - total);
    const daysLeft = days - elapsed;
    return {
      total, remaining, pct: total / goal, elapsed, daysLeft, targetPace, shouldBe,
      ahead, aheadDays: ahead / targetPace, avg,
      needed: daysLeft > 0 ? remaining / daysLeft : remaining,
      projected: avg * days,
      finish: avg > 0 ? addDays(start, Math.ceil(goal / avg) - 1) : null,
      done: total >= goal,
    };
  }

  // One point per day 1..elapsed: actual and target cumulative.
  function series(state, today) {
    const { goal, start, days, log } = state;
    const n = Math.max(0, Math.min(days, dayNumber(start, today)));
    let cum = 0;
    return Array.from({ length: n }, (_, i) => {
      const date = addDays(start, i);
      const reps = log[date] || 0;
      cum += reps;
      return { day: i + 1, date, reps, cum, target: (goal / days) * (i + 1) };
    });
  }

  // Strictly validate an imported backup; returns a clean state or null.
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  function parseBackup(d) {
    if (!d || typeof d !== 'object' || !d.log || typeof d.log !== 'object') return null;
    const goal = Math.floor(Number(d.goal)), days = Math.floor(Number(d.days));
    if (!(goal > 0 && days > 0 && Number.isFinite(goal) && Number.isFinite(days))) return null;
    if (typeof d.start !== 'string' || !DATE.test(d.start) || isNaN(parse(d.start))) return null;
    const log = {};
    for (const [k, v] of Object.entries(d.log)) {
      if (!DATE.test(k) || !Number.isInteger(v) || v < 0) return null;
      if (v) log[k] = v;
    }
    return { goal, days, start: d.start, log };
  }

  const api = { parseBackup, parse, addDays, dayNumber, todayStr, stats, series };
  if (typeof module !== 'undefined') module.exports = api; else root.Logic = api;
})(this);
