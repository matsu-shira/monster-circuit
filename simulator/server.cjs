const { batch, limit } = require("./run.cjs");
const { readFileSync } = require("node:fs");
let busy = false;
const server = require("node:http").createServer(async (req, res) => {
  const send = (value) => res.write(JSON.stringify(value) + "\n");
  if (req.headers.host !== new URL(url).host) {
    res.writeHead(403);
    return res.end();
  }
  if (req.url === "/" || req.url === "/report.js") {
    res.setHeader(
      "Content-Type",
      req.url === "/" ? "text/html; charset=utf-8" : "text/javascript",
    );
    return res.end(
      readFileSync(
        __dirname + (req.url === "/" ? "/index.html" : req.url),
        "utf8",
      ).replaceAll("__LIMIT__", String(limit)),
    );
  }
  if (
    req.url !== "/run" ||
    req.method !== "POST" ||
    req.headers.origin !== url ||
    req.headers["content-type"] !== "application/json"
  ) {
    res.writeHead(404);
    return res.end();
  }
  if (busy) return res.end(JSON.stringify({ error: "実行中です" }));
  busy = true;
  const controller = new AbortController();
  res.on("close", () => controller.abort());
  try {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 1024) throw Error("入力が大きすぎます");
    }
    const report = await batch(
      JSON.parse(body),
      (done) => send({ done }),
      controller.signal,
    );
    send({ report });
  } catch (e) {
    send({ error: e.message });
  } finally {
    busy = false;
    res.end();
  }
});
let url;
server.listen(0, "127.0.0.1", () => {
  url = "http://127.0.0.1:" + server.address().port;
  console.log(url);
  if (process.platform === "win32")
    require("node:child_process").spawn("cmd.exe", ["/c", "start", url]);
});
