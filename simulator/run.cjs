const {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} = require("node:worker_threads");
const { version, run } = require("./engine.cjs");
const { sum, validate, integer } = require("./report.js");
const limit = Math.min(32, require("node:os").availableParallelism());
if (!isMainThread) {
  parentPort.on("message", async (range) =>
    parentPort.postMessage(await run({ ...workerData, ...range })),
  );
}
function batch(
  { start, count, workers, difficultyMode, power, ai },
  progress = () => {},
  signal,
) {
  const config = { difficultyMode, power, ai };
  validate(config);
  integer(start, 1, 4294967295);
  integer(count, 100, 100000);
  integer(start + count - 1, 1, 4294967295);
  integer(workers, 1, limit);
  let next = start,
    done = 0,
    data;
  const pool = [];
  return new Promise((resolve, reject) => {
    signal?.addEventListener("abort", () => reject(Error("中止")));
    for (let i = 0; i < workers; i++) {
      const w = new Worker(__filename, { workerData: config });
      pool.push(w);
      let size;
      function send() {
        size = Math.min(50, Math.ceil(count / workers), start + count - next);
        if (size > 0) {
          w.postMessage({ start: next, count: size });
          next += size;
        }
      }
      w.on("error", reject);
      w.on("message", (part) => {
        try {
          data = sum(data, part);
          done += size;
          progress(done);
          if (done === count)
            resolve({
              version,
              config,
              ranges: [[start, start + count - 1]],
              data,
            });
          else send();
        } catch (e) {
          reject(e);
        }
      });
      send();
    }
  }).finally(() => pool.forEach((w) => w.terminate()));
}
module.exports = { batch, limit };
