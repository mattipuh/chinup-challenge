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

  const api = { parse, addDays, dayNumber, todayStr, stats, series };
  if (typeof module !== 'undefined') module.exports = api; else root.Logic = api;
})(this);
