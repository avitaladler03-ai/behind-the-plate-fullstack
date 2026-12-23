// Browser end-to-end checks in headless Edge/Chrome over the DevTools protocol. No dependencies.
// Usage: node tests/e2e.mjs <site-url> <worker-url> [screenshot-dir]
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [SITE, API] = process.argv.slice(2, 4).map((u) => u?.replace(/\/$/, ""));
const SHOTS = process.argv[4];
if (!SITE || !API) {
  console.error("Usage: node tests/e2e.mjs <site-url> <worker-url> [screenshot-dir]");
  process.exit(2);
}

const exe = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find(existsSync);
const profile = mkdtempSync(join(tmpdir(), "plate-e2e-"));
const browser = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
  "--no-first-run", "--hide-scrollbars", "about:blank"]);
const endpoint = await new Promise((resolve, reject) => {
  let log = "";
  browser.stderr.on("data", (d) => {
    log += d;
    const m = log.match(/DevTools listening on (ws:\/\/\S+)/);
    if (m) resolve(m[1]);
  });
  setTimeout(() => reject(new Error("browser did not start")), 20000);
});
const targets = await (await fetch(`http://127.0.0.1:${new URL(endpoint).port}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));

let id = 0;
const pending = new Map();
const consoleErrors = [];
const requests = [];
let expectErrors = false;
ws.addEventListener("message", ({ data }) => {
  const msg = JSON.parse(data);
  if (msg.id) return pending.get(msg.id)?.(msg);
  if (msg.method === "Network.requestWillBeSent") requests.push(msg.params.request);
  if (expectErrors) return;
  if (msg.method === "Runtime.exceptionThrown") consoleErrors.push(msg.params.exceptionDetails.text);
  if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
    consoleErrors.push(`${msg.params.entry.text} ${msg.params.entry.url ?? ""}`);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitFor = async (expression, ms = 15000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await evaluate(expression).catch(() => false)) return true;
    await sleep(100);
  }
  return false;
};
const open = async () => {
  await send("Page.navigate", { url: SITE });
  await waitFor("document.readyState === 'complete' && !!document.querySelector('#ask-3 .send')");
};
const viewport = (width, height, mobile) =>
  send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
const shot = async (name, selector) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  if (selector) await evaluate(`document.querySelector('${selector}').scrollIntoView({behavior:'instant'})`);
  await sleep(name.endsWith("hero") ? 2800 : 700);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(data, "base64"));
};

let passed = 0;
let failed = 0;
const check = (name, ok, detail = "") => {
  ok ? passed++ : failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  [${detail}]` : ""}`);
};

const DISH = { 1: "בוראטה בגינת השף", 2: "ריזוטו פטריות יער", 3: "שוקולד בחצות" };
const NUTS = { 1: true, 2: false, 3: true };

try {
  for (const domain of ["Page", "Runtime", "Log", "Network"]) await send(`${domain}.enable`);
  await viewport(1280, 800, false);
  await open();

  check("Hebrew RTL document", await evaluate("document.documentElement.lang==='he' && document.documentElement.dir==='rtl'"));
  check("one h1, one main, one footer", await evaluate("['h1','main','footer'].every(t=>document.querySelectorAll(t).length===1)"));
  check("all navigation links have a target", await evaluate("[...document.querySelectorAll('nav a')].every(a=>document.querySelector(a.getAttribute('href')))"));
  check("five navigation links", await evaluate("document.querySelectorAll('nav a').length===5"));
  check("agent section lists three tools", await evaluate("document.querySelectorAll('.tools li').length===3"));
  check("ask-the-chef panels collapsed by default", await evaluate("[...document.querySelectorAll('.ask')].every(d=>!d.open)"));
  check("behind-the-scenes collapsed by default", await evaluate("!document.getElementById('behind-details').open"));
  check("every select has a label", await evaluate("[...document.querySelectorAll('select')].every(s=>s.labels.length===1)"));
  check("Hebrew web font loaded", await evaluate("document.fonts.ready.then(()=>document.fonts.check('700 20px Frank','אבג'))"));
  check("all images load", await evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().then(()=>true,()=>false)})).then(r=>r.every(Boolean))"));

  const options = await evaluate("[...document.querySelector('#ask-1 select').options].map(o=>[o.value,o.text])");
  const menu = await (await fetch(`${API}/`)).json();
  check("question list matches the Worker",
    JSON.stringify(options) === JSON.stringify(menu.questions.map((q) => [q.id, q.label])));
  check("dish names match the Worker", JSON.stringify(await evaluate("[...document.querySelectorAll('.dish h3')].map(h=>h.textContent)")) ===
    JSON.stringify(menu.dishes.map((d) => d.name)));

  for (const d of [1, 2, 3]) {
    requests.length = 0;
    const button = `document.querySelector('[data-dish="${d}"] .nut-button')`;
    const answer = `document.querySelector('[data-dish="${d}"] .nut-answer')`;
    const busy = await evaluate(`(()=>{${button}.click(); ${button}.click(); return ${button}.disabled})()`);
    check(`dish ${d}: button disabled while waiting`, busy);
    check(`dish ${d}: success state`, await waitFor(`${answer}.dataset.state==='success'`));
    const calls = requests.filter((r) => r.method === "GET");
    check(`dish ${d}: one GET to the original ?dish=${d} interface`, calls.length === 1 && calls[0].url === `${API}/?dish=${d}`, calls.map((c) => c.url).join(" "));
    const server = await (await fetch(`${API}/?dish=${d}`)).json();
    check(`dish ${d}: shows the server's answer`, (await evaluate(`${answer}.textContent`)) === server.answer && server.nuts === NUTS[d] && server.dish === DISH[d]);
  }

  for (const d of [1, 2, 3]) {
    let good = 0;
    for (const [value] of options) {
      const server = await (await fetch(`${API}/?dish=${d}&question=${value}`)).json();
      await evaluate(`(()=>{const a=document.getElementById('ask-${d}'); a.querySelector('select').value='${value}'; a.querySelector('.send').click()})()`);
      await waitFor(`document.querySelector('#ask-${d} .journey').dataset.state==='answered'`);
      const ticket = await evaluate(`['.t-dish','.t-question','.t-answer'].map(c=>document.querySelector('#ask-${d} '+c).textContent)`);
      if (JSON.stringify(ticket) === JSON.stringify([server.dish, server.questionLabel, server.answer])) good++;
    }
    check(`dish ${d}: all 8 questions produce a matching kitchen ticket`, good === 8, `${good}/8`);
  }

  const behind = await evaluate("['b-url','b-status','b-ms','b-json'].map(i=>document.getElementById(i).textContent)");
  check("behind the scenes shows the last real request", behind[0] === `${API}/?dish=3&question=story` && behind[1] === "200" && /^\d+$/.test(behind[2]) && JSON.parse(behind[3]).question === "story", behind.slice(0, 3).join(" "));
  await evaluate("document.getElementById('behind-link').click()");
  check("navigation link opens behind the scenes", await evaluate("document.getElementById('behind-details').open"));

  await evaluate("document.getElementById('ask-1').open = true; document.querySelector('#ask-1 .send').focus()");
  check("send button is keyboard focusable", await evaluate("document.activeElement.classList.contains('send')"));
  await evaluate("document.activeElement.click()");
  await waitFor("!document.querySelector('#ask-1 .send').disabled");
  check("keyboard focus stays on the button after an answer", await evaluate("document.activeElement.classList.contains('send')"));
  check("no console errors in normal use", consoleErrors.length === 0, consoleErrors.join(" ; "));

  await viewport(390, 844, true);
  await open();
  const burger = "document.querySelector('.burger')";
  check("mobile: links hidden behind a hamburger button", await evaluate(`getComputedStyle(document.getElementById('nav')).visibility==='hidden' && getComputedStyle(${burger}).display!=='none'`));
  await evaluate(`${burger}.click()`);
  await sleep(500);
  check("mobile: content behind the open menu is inert", await evaluate("document.querySelector('main').inert"));
  check("mobile: hamburger opens the menu", await evaluate(`getComputedStyle(document.getElementById('nav')).visibility==='visible' && ${burger}.getAttribute('aria-expanded')==='true'`));
  await shot("mobile-nav");
  await evaluate("document.querySelector('nav a[href=\"#ask-1\"]').click()");
  await sleep(500);
  check("mobile: choosing a link closes the menu and opens ask-the-chef", await evaluate(`${burger}.getAttribute('aria-expanded')==='false' && document.getElementById('ask-1').open`));
  await evaluate(`${burger}.click()`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", windowsVirtualKeyCode: 27 });
  check("mobile: Escape closes the menu", await evaluate(`${burger}.getAttribute('aria-expanded')==='false'`));

  for (const [w, h] of [[320, 700], [360, 780], [390, 844], [768, 1024], [1440, 900]]) {
    await viewport(w, h, w < 700);
    await open();
    await evaluate("document.querySelector('#ask-2 .send').click()");
    await waitFor("document.querySelector('#ask-2 .journey').dataset.state==='answered'");
    await evaluate("document.getElementById('behind-details').open = true");
    const overflow = await evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth");
    const wide = await evaluate("[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width && !e.closest('.skip,.sr-only,.hero > img,figure img') && (r.right>innerWidth+1||r.left<-1)}).slice(0,4).map(e=>e.tagName+'.'+e.className).join(' ')");
    check(`no horizontal overflow at ${w}px`, overflow <= 0 && !wide, wide);
  }

  if (SHOTS) {
    for (const [prefix, w, h] of [["desktop", 1440, 900], ["tablet", 768, 1024], ["mobile", 390, 844]]) {
      await viewport(w, h, w < 700);
      await open();
      await evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");
      await shot(`${prefix}-hero`);
      await shot(`${prefix}-story`, "#story");
      await shot(`${prefix}-menu`, "[data-dish=\"1\"]");
      await shot(`${prefix}-menu2`, "[data-dish=\"2\"]");
      await evaluate("document.getElementById('ask-2').open = true");
      await evaluate("document.querySelector('#ask-2 .send').click()");
      await waitFor("document.querySelector('#ask-2 .journey').dataset.state==='answered'");
      await shot(`${prefix}-ticket`, "#ask-2 .send");
      await evaluate("document.getElementById('behind-details').open = true");
      await shot(`${prefix}-chef`, "#behind");
      await shot(`${prefix}-footer`, "footer");
    }
  }

  await viewport(1280, 800, false);
  await open();
  expectErrors = true;
  await send("Network.setBlockedURLs", { urls: [`${API}/*`] });
  await evaluate("document.querySelector('[data-dish=\"1\"] .nut-button').click(); document.querySelector('#ask-1 .send').click()");
  check("blocked server: nut button shows error state", await waitFor("document.querySelector('[data-dish=\"1\"] .nut-answer').dataset.state==='error'"));
  check("blocked server: journey shows failure, no ticket", await waitFor("document.querySelector('#ask-1 .journey').dataset.state==='failed' && document.querySelector('#ask-1 .ticket').hidden"));
  check("blocked server: retry offered and buttons re-enabled", await evaluate("!document.querySelector('#ask-1 .retry').hidden && !document.querySelector('#ask-1 .send').disabled && !document.querySelector('[data-dish=\"1\"] .nut-button').disabled"));
  await send("Network.setBlockedURLs", { urls: [] });
  await evaluate("document.querySelector('#ask-1 .retry').click()");
  check("retry succeeds once the server is back", await waitFor("document.querySelector('#ask-1 .journey').dataset.state==='answered' && !document.querySelector('#ask-1 .ticket').hidden"));
} finally {
  ws.close();
  browser.kill();
  await sleep(800);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* profile still locked */ }
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
