// Local development only: serves site/ on :8788 and the Worker code on :8787 (with an in-memory KV).
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import worker from "../worker/worker.js";

const SITE = resolve(fileURLToPath(new URL("../site", import.meta.url)));
const TYPES = { ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const store = new Map();
const env = { VISITS: { get: async (k) => store.get(k) ?? null, put: async (k, v) => void store.set(k, v) } };

http.createServer(async (req, res) => {
  const response = await worker.fetch(new Request(`http://127.0.0.1:8787${req.url}`, { method: req.method }), env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(8787, "127.0.0.1");

http.createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = join(SITE, normalize(path === "/" ? "index.html" : path));
  try {
    if (!file.startsWith(SITE)) throw new Error("outside site");
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
}).listen(8788, "127.0.0.1", () => console.log("site http://127.0.0.1:8788  api http://127.0.0.1:8787"));
