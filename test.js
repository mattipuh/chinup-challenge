const assert = require('assert');
const L = require('./logic.js');
global.window = {}; require('./seed.js');
const s = L.stats(window.SEED, '2026-12-12');
assert.strictEqual(s.total, 1204);
assert.strictEqual(s.elapsed, 48);
assert.strictEqual(s.remaining, 2796);
assert.ok(Math.abs(s.pct - 0.301) < 1e-9);
assert.ok(Math.abs(s.avg - 25.083333) < 1e-5);
assert.ok(Math.abs(s.targetPace - 10.958904) < 1e-5);
assert.ok(Math.abs(s.ahead - 677.9726) < 1e-3);
assert.ok(Math.abs(s.needed - 8.82019) < 1e-4);
assert.ok(Math.abs(s.projected - 9155.4167) < 1e-3);
assert.strictEqual(s.finish, '2027-04-03');
// edge cases
const empty = { goal: 4000, start: '2026-10-26', days: 365, log: {} };
assert.strictEqual(L.stats(empty, '2026-10-20').elapsed, 0);          // before start
assert.strictEqual(L.stats(empty, '2026-10-26').finish, null);        // no reps yet
assert.strictEqual(L.stats(empty, '2030-01-01').elapsed, 365);        // after end: capped
assert.strictEqual(L.stats(empty, '2030-01-01').needed, 4000);        // no days left
assert.strictEqual(L.series(window.SEED, '2026-12-12').length, 48);
assert.strictEqual(L.series(window.SEED, '2026-12-12')[47].cum, 1204);
assert.strictEqual(L.addDays('2026-12-31', 1), '2027-01-01');
assert.strictEqual(L.stats({ ...empty, log: { '2026-10-26': 4500 } }, '2026-10-26').done, true);
// backup import validation
assert.deepStrictEqual(L.parseBackup(JSON.parse(JSON.stringify(window.SEED))), window.SEED);
for (const bad of [null, {}, { ...empty, start: '"><img src=x onerror=alert(1)>' }, { ...empty, log: { '2026-10-26': '<b>' } },
  { ...empty, log: { 'x"><script>': 5 } }, { ...empty, log: { '2026-10-26': -3 } }, { ...empty, goal: 'abc' }, { ...empty, days: 0 }])
  assert.strictEqual(L.parseBackup(bad), null);
console.log('all tests passed');
