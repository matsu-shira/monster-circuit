const assert = require("node:assert/strict");
const { batch, limit } = require("./run.cjs");
const { merge } = require("./report.js");
async function check() {
  const ref = JSON.parse(require("node:fs").readFileSync(process.argv[2]));
  const config = {
    difficultyMode: ref.difficulty,
    start: ref.seedRange[0],
    count: ref.runsPerPolicy,
    workers: Math.min(2, limit),
    power: 100,
    ai: 100,
  };
  const t = performance.now();
  const report = await batch(config);
  console.log(config, Math.round(performance.now() - t), "ms");
  const { results, activity } = report.data;
  assert.deepEqual({ ...activity }, ref.activity);
  for (const p of ["random", "damage"]) {
    assert.deepEqual(
      results[p].map((r, i) => ({
        ...r,
        floor: i + 1,
        winRate: r.reached ? r.wins / r.reached : null,
      })),
      ref.results[p],
    );
    console.log(p, results[p][49].wins);
  }
  assert.throws(() => merge([report, report]), /重複/);
  assert.deepEqual(merge([report]), report);
  console.log("OK");
}
check();
