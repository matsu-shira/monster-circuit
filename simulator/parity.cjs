const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const { run } = require("./engine.cjs");
const play = require("fs")
  .readFileSync("tests/balance.cjs", "utf8")
  .split("const result=await page.evaluate(")[1]
  .split(",{count,start,difficultyMode,practical,strategyMode,tuning});")[0];
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    for (const difficultyMode of ["normal", "hard"]) {
      const page = await b.newPage();
      await page.goto("http://127.0.0.1:8000/");
      for (let start = 1; start <= 100; start++) {
        const cfg = {
          difficultyMode,
          start,
          count: 1,
          power: 100,
          ai: 100,
          practical: true,
          strategyMode: true,
          tuning: 0,
        };
        const ref = await page.evaluate(
          "(" + play + ")(" + JSON.stringify(cfg) + ")",
        );
        const actual = await run(cfg);
        assert.deepEqual(actual.activity, ref.activity);
        for (const p of ["random", "damage"])
          assert.deepEqual(
            actual.results[p],
            ref.results[p].map(({ floor, winRate, ...row }) => row),
          );
      }
      console.log(difficultyMode, "100 passed");
    }
  } finally {
    await b.close();
  }
})();
