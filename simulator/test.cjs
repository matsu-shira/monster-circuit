const assert = require("node:assert/strict");
const { batch, limit } = require("./run.cjs");
const { merge } = require("./report.js");
async function test() {
  const base = {
    start: 1,
    count: 100,
    workers: Math.min(limit, 2),
    difficultyMode: "normal",
    ai: 100,
    power: 100,
  };
  for (const invalid of [
    { start: 4294967295 },
    { count: 99 },
    { count: 100001 },
    { ai: -1 },
    { workers: 0 },
    { power: 301 },
    { difficultyMode: "easy" },
  ]) {
    assert.throws(() => batch({ ...base, ...invalid }));
  }
  const a = await batch(base),
    b = await batch({ ...base, start: 101 });
  const combined = merge([b, a]);
  const single = await batch({ ...base, count: 200, workers: 1 });
  assert.deepEqual(combined.data, single.data);
  assert.throws(() => merge([a, a]), /重複/);
  assert.throws(() => merge([a, { ...b, version: "other" }]), /条件/);
  const tuned = await batch({ ...base, start: 101, power: 150, ai: 0 });
  assert.notDeepEqual(tuned.data.results, b.data.results);
  assert.throws(() => merge([a, tuned]), /条件/);
  for (const p of ["random", "damage"]) {
    const stats = combined.data.usage[p];
    const rows = combined.data.results[p];
    for (const map of Object.values(stats)) assert.ok(Object.keys(map).length);
    assert.equal(
      Object.values(stats.causes).reduce((x, y) => x + y, 0),
      200 - rows[49].wins - rows.reduce((x, r) => x + r.capped, 0),
    );
  }
  console.log("Validation, tuning, worker consistency and merge passed");
}
test();
