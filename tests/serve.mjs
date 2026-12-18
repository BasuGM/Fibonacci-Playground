import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
const root = resolve(process.env.SITE || "out");
const prefix = process.env.PREFIX || "/";
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(
    new URL(req.url, "http://localhost").pathname,
  );
  const file = resolve(
    root,
    path.slice(prefix.length) + (path.endsWith("/") ? "index.html" : ""),
  );
  try {
    if (!path.startsWith(prefix) || !file.startsWith(root + "/")) throw Error();
    const buf = await readFile(file);
    res.setHeader(
      "content-type",
      {
        ".js": "application/javascript",
        ".html": "text/html",
        ".webp": "image/webp",
        ".css": "text/css",
        ".woff2": "font/woff2",
        ".txt": "text/plain",
      }[extname(file)] || "application/octet-stream",
    );
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) =>
  server.listen(Number(process.env.PORT || 0), "127.0.0.1", r),
);
process.env.URL = "http://127.0.0.1:" + server.address().port + prefix;
try {
  if (process.env.SCREENS) await import("./screens.mjs");
  else if (process.env.VIEWPORT) await import("./viewport.mjs");
  else await import("./qa.mjs");
  if (process.argv.length > 2) await import("./shots.mjs");
} finally {
  if (!process.env.PORT) server.close();
}
