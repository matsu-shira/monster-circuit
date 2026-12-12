function integer(n, min, max) {
  if (!Number.isSafeInteger(n) || n < min || n > max)
    throw Error("数値が範囲外です");
}
function validate({ difficultyMode, power, ai }) {
  if (!["normal", "hard"].includes(difficultyMode))
    throw Error("難易度が不正です");
  integer(power, 10, 300);
  integer(ai, 0, 300);
}
function sum(a, b) {
  if (typeof b === "number") {
    integer(b, 0, Number.MAX_SAFE_INTEGER);
    return (a ?? 0) + b;
  }
  if (!b || typeof b !== "object") throw Error("形式エラー");
  a ??= Array.isArray(b) ? [] : Object.create(null);
  for (const [k, v] of Object.entries(b)) {
    if (k in Object.prototype || k === "length") throw Error("キーが不正です");
    a[k] = sum(a[k], v);
  }
  return a;
}
function merge(files) {
  const { version, config } = files[0];
  if (!/^[a-f0-9]{64}$/.test(version)) throw Error("バージョンが不正です");
  validate(config);
  let data,
    ranges = [];
  for (const x of files) {
    if (
      !version ||
      x.version !== version ||
      JSON.stringify(x.config) !== JSON.stringify(config)
    )
      throw Error("バージョンまたは試験条件が異なります");
    if (!x.ranges.length) throw Error("シードがありません");
    let n = 0;
    for (const [l, r] of x.ranges) {
      integer(l, 1, 4294967295);
      integer(r, l, 4294967295);
      ranges.push([l, r]);
      n += r - l + 1;
    }
    for (const p of ["random", "damage"]) {
      const rows = x.data.results[p];
      if (!Array.isArray(rows)) throw Error("階層データが不正です");
      if (rows.length !== 50 || rows[0].reached !== n)
        throw Error("階層データが不正です");
      for (const row of rows) {
        for (const k of ["wins", "reached", "losses", "capped"])
          integer(row[k], 0, n);
        if (row.wins + row.losses + row.capped > row.reached)
          throw Error("勝敗数が不正です");
      }
      for (const k of ["monsters", "moves", "relics", "causes"])
        for (const v of Object.values(x.data.usage[p][k]))
          integer(v, 0, n * 25000);
    }
    data = sum(data, x.data);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  if (ranges.some(([l], i) => i && l <= ranges[i - 1][1]))
    throw Error("シード範囲が重複しています");
  return { version, config, ranges, data };
}
if (typeof module !== "undefined")
  module.exports = { sum, validate, integer, merge };
