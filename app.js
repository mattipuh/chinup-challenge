(() => {
  const L = Logic, KEY = 'chinup-challenge-v1';
  const $ = (s) => document.querySelector(s);
  const app = $('#app'), tabs = $('#tabs');
  let state = JSON.parse(localStorage.getItem(KEY) || 'null');
  let tab = 'today', sel = L.todayStr(), persisted = null;
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const n0 = (x) => Math.round(x).toLocaleString('en');
  const n1 = (x) => (Math.round(x * 10) / 10).toLocaleString('en');
  const sign = (x, f = n0) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x));
  const dfmt = (s) => new Date(L.parse(s)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const dfull = (s) => new Date(L.parse(s)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

  // Ask the browser to mark our storage as persistent so it is not evicted under storage pressure.
  const askPersist = () => navigator.storage && navigator.storage.persist
    ? navigator.storage.persist().then((p) => { persisted = p; }, () => { persisted = false; }) : Promise.resolve();

  function setReps(date, v) {
    v = Math.max(0, Math.floor(v) || 0);
    if (v) state.log[date] = v; else delete state.log[date];
    save(); render();
  }

  // ---------- setup / goal form ----------
  function form(first) {
    const s = state || { goal: 4000, start: L.todayStr(), days: 365, log: {} };
    const seed = window.SEED;
    app.innerHTML = `<h1>${first ? 'Set your goal' : 'Goal settings'}</h1><div class="card">
      <label>Goal (chin-ups)</label><input id="g" type="number" inputmode="numeric" min="1" value="${first ? seed.goal : s.goal}">
      <label>Start date</label><input id="s" type="date" value="${first ? seed.start : s.start}">
      <label>Challenge length (days)</label><input id="d" type="number" inputmode="numeric" min="1" value="${first ? seed.days : s.days}"></div>
      <p id="err" class="bad"></p>
      ${first ? `<button class="pri" id="seed" style="width:100%;margin-bottom:8px">Start with my ${Object.keys(seed.log).length} imported days</button>
        <button class="ghost" id="empty" style="width:100%">Start empty</button>`
        : `<button class="pri" id="ok" style="width:100%">Save goal</button>
        <h2>Backup</h2>
        <p class="dim" style="font-size:14px;margin:0 0 8px">Data lives only on this phone. ${persisted ? 'Storage is marked persistent, so the browser will not evict it automatically.' : 'Tip: add the app to your Home Screen so the browser keeps its storage.'}
        Clearing website data in phone settings still erases it, so export a backup now and then.</p>
        <div class="row"><button id="exp">Export</button><button id="imp">Import</button></div>
        <input id="file" type="file" accept="application/json" hidden>
        <h2>Danger zone</h2><button class="ghost" id="wipe" style="width:100%">Erase all data</button>`}`;
    const read = () => {
      const goal = +$('#g').value, days = +$('#d').value, start = $('#s').value;
      if (!(goal > 0 && days > 0 && start)) { $('#err').textContent = 'Fill in all three fields.'; return null; }
      return { goal: Math.floor(goal), days: Math.floor(days), start };
    };
    if (first) {
      const go = (log) => () => { const v = read(); if (v) { state = { ...v, log }; save(); askPersist(); render(); } };
      $('#seed').onclick = go({ ...seed.log }); $('#empty').onclick = go({});
    } else {
      $('#ok').onclick = () => { const v = read(); if (v) { Object.assign(state, v); save(); tab = 'today'; render(); } };
      $('#exp').onclick = () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' }));
        a.download = `chinup-backup-${L.todayStr()}.json`; a.click();
      };
      $('#imp').onclick = () => $('#file').click();
      $('#file').onchange = async (e) => {
        try {
          const d = JSON.parse(await e.target.files[0].text());
          if (!(d.goal > 0 && d.days > 0 && d.start && d.log && typeof d.log === 'object')) throw 0;
          state = { goal: d.goal, days: d.days, start: d.start, log: d.log }; save(); tab = 'today'; render();
        } catch { $('#err').textContent = 'That file is not a valid backup.'; }
      };
      $('#wipe').onclick = () => { if (confirm('Erase all chin-up data on this phone?')) { localStorage.removeItem(KEY); state = null; render(); } };
    }
  }

  // ---------- today ----------
  function today() {
    const reps = state.log[sel] || 0, t = L.todayStr(), st = L.stats(state, t);
    const recent = Array.from({ length: 7 }, (_, i) => L.addDays(t, -i));
    app.innerHTML = `<h1>Chin-up challenge</h1>
      <div class="card hero">
        <div class="date"><button id="prev">‹</button><span>${sel === t ? 'Today · ' : ''}${dfmt(sel)}</span><button id="next">›</button></div>
        <div class="big">${reps}</div><div class="dim">chin-ups</div>
        <div class="row" style="margin:16px 0 8px"><button data-add="1">+1</button><button data-add="5">+5</button><button data-add="10">+10</button><button data-add="-1">−1</button></div>
        <input id="set" type="number" inputmode="numeric" min="0" placeholder="Or type the day's total">
      </div>
      <div class="card"><div class="row" style="justify-content:space-between"><span>${n0(st.total)} / ${n0(state.goal)}</span><span class="dim" style="text-align:right">${(st.pct * 100).toFixed(1)}%</span></div>
        <div class="bar"><i style="width:${Math.min(100, st.pct * 100)}%"></i></div>
        <span class="${st.ahead >= 0 ? 'good' : 'bad'}">${sign(st.ahead)} vs target pace</span></div>
      <h2>Recent days</h2><div class="card">${recent.map((d) => `<div class="recent" data-d="${d}"><span>${dfmt(d)}</span><b>${state.log[d] || '–'}</b></div>`).join('')}</div>`;
    const clampDate = (d) => (L.parse(d) > L.parse(t) ? t : d);
    $('#prev').onclick = () => { sel = L.addDays(sel, -1); render(); };
    $('#next').onclick = () => { sel = clampDate(L.addDays(sel, 1)); render(); };
    app.querySelectorAll('[data-add]').forEach((b) => (b.onclick = () => setReps(sel, reps + +b.dataset.add)));
    app.querySelectorAll('[data-d]').forEach((r) => (r.onclick = () => { sel = r.dataset.d; render(); }));
    $('#set').onchange = (e) => e.target.value !== '' && setReps(sel, +e.target.value);
  }

  // ---------- charts (inline SVG) ----------
  function lineChart(pts, goal, days) {
    const W = 340, H = 180, p = { l: 38, r: 8, t: 8, b: 20 };
    const xs = (d) => p.l + ((d - 1) / Math.max(1, days - 1)) * (W - p.l - p.r);
    const max = Math.max(goal, pts.length ? pts[pts.length - 1].cum : 0);
    const ys = (v) => H - p.b - (v / max) * (H - p.t - p.b);
    const line = (k) => pts.map((q, i) => `${i ? 'L' : 'M'}${xs(q.day).toFixed(1)},${ys(q[k]).toFixed(1)}`).join('');
    const grid = [0, .5, 1].map((f) => `<line x1="${p.l}" x2="${W - p.r}" y1="${ys(max * f)}" y2="${ys(max * f)}" stroke="#2c3441"/><text x="${p.l - 4}" y="${ys(max * f) + 4}" fill="#8e99a8" font-size="10" text-anchor="end">${n0(max * f)}</text>`).join('');
    const tgt = `M${xs(1)},${ys(goal / days)}L${xs(days)},${ys(goal)}`;
    return `<svg viewBox="0 0 ${W} ${H}">${grid}<path d="${tgt}" stroke="#8e99a8" stroke-dasharray="4 4" fill="none"/>
      <path d="${line('cum')}" stroke="#ffb020" stroke-width="2.5" fill="none"/>
      <text x="${p.l}" y="${H - 4}" fill="#8e99a8" font-size="10">day 1</text><text x="${W - p.r}" y="${H - 4}" fill="#8e99a8" font-size="10" text-anchor="end">day ${days}</text></svg>`;
  }
  function barChart(pts, avg, target) {
    const sl = pts.slice(-30), W = 340, H = 140, p = { l: 30, b: 4, t: 8 };
    const max = Math.max(target * 1.2, avg * 1.2, ...sl.map((q) => q.reps), 1), bw = (W - p.l) / Math.max(sl.length, 1);
    const y = (v) => H - p.b - (v / max) * (H - p.b - p.t);
    return `<svg viewBox="0 0 ${W} ${H}">${sl.map((q, i) => `<rect x="${p.l + i * bw + 1}" y="${y(q.reps)}" width="${Math.max(1, bw - 2)}" height="${H - p.b - y(q.reps)}" rx="2" fill="${q.reps >= target ? '#ffb020' : '#5b6678'}"/>`).join('')}
      <line x1="${p.l}" x2="${W}" y1="${y(target)}" y2="${y(target)}" stroke="#4ade80" stroke-dasharray="4 4"/>
      <text x="${p.l - 4}" y="${y(target) + 4}" fill="#4ade80" font-size="10" text-anchor="end">${n0(target)}</text></svg>`;
  }

  // ---------- stats ----------
  function statsView() {
    const t = L.todayStr(), s = L.stats(state, t), pts = L.series(state, t);
    const cell = (v, l, c = '') => `<div class="stat"><b class="${c}">${v}</b><small>${l}</small></div>`;
    const dayWord = (x) => `${sign(x, n1)} day${Math.abs(x) >= 1.05 || Math.abs(x) < .95 ? 's' : ''}`;
    app.innerHTML = `<h1>Statistics</h1>
      ${s.done ? '<div class="card hero good"><b>Goal reached! 🎉</b></div>' : ''}
      <div class="grid">
        ${cell(n0(s.total), `of ${n0(state.goal)} done`)}${cell((s.pct * 100).toFixed(1) + '%', `${n0(s.remaining)} remaining`)}
        ${cell(sign(s.ahead), 'chin-ups vs target', s.ahead >= 0 ? 'good' : 'bad')}${cell(dayWord(s.aheadDays), 'of work ahead/behind', s.ahead >= 0 ? 'good' : 'bad')}
      </div>
      <h2>Progress vs target</h2><div class="card">${lineChart(pts, state.goal, state.days)}<small class="dim">Orange: you · dashed: target pace</small></div>
      <h2>Pace</h2><div class="grid">
        ${cell(n1(s.avg), 'your average / day')}${cell(n1(s.targetPace), 'target / day')}
        ${cell(n1(s.needed), 'needed / day to finish')}${cell(n0(s.projected), 'projected total at this pace')}
        ${cell(s.finish ? dfull(s.finish) : 'n/a', 'projected finish date')}${cell(`${s.elapsed} / ${state.days}`, 'days elapsed')}
      </div>
      <h2>Last 30 days</h2><div class="card">${barChart(pts, s.avg, s.targetPace)}<small class="dim">Orange: met target pace · green line: target/day</small></div>`;
  }

  function render() {
    tabs.hidden = !state;
    if (!state) return form(true);
    tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    ({ today, stats: statsView, settings: () => form(false) })[tab]();
  }
  tabs.onclick = (e) => { if (e.target.dataset.tab) { tab = e.target.dataset.tab; render(); window.scrollTo(0, 0); } };
  render();
  if (state) askPersist().then(() => tab === 'settings' && render());
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
})();
