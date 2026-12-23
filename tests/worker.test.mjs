import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { DISHES, QUESTIONS } from "../worker/worker.js";

const call = (path, init, env) => worker.fetch(new Request("https://kitchen.example" + path, init), env);
const get = async (path) => {
  const res = await call(path);
  return { res, body: await res.json() };
};

// Expected facts, written by hand so the tests do not just echo the data set.
const FACTS = {
  1: { dish: "בוראטה בגינת השף", nuts: true, vegetarian: true, gluten: false, dairy: true },
  2: { dish: "ריזוטו פטריות יער", nuts: false, vegetarian: true, gluten: false, dairy: true },
  3: { dish: "שוקולד בחצות", nuts: true, vegetarian: true, gluten: true, dairy: true },
};

test("root returns a JSON menu", async () => {
  const { res, body } = await get("/");
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "application/json; charset=utf-8");
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
  assert.equal(body.dishes.length, 3);
  assert.equal(body.questions.length, 8);
});

for (const [id, facts] of Object.entries(FACTS)) {
  test(`?dish=${id} keeps the lecturer's interface`, async () => {
    const { res, body } = await get(`/?dish=${id}`);
    assert.equal(res.status, 200);
    assert.equal(body.dish, facts.dish);
    assert.strictEqual(body.nuts, facts.nuts);
    assert.ok(body.answer.length > 0);
    assert.equal(body.question, "nuts");
  });

  for (const question of Object.keys(QUESTIONS)) {
    test(`?dish=${id}&question=${question}`, async () => {
      const { res, body } = await get(`/?dish=${id}&question=${question}`);
      assert.equal(res.status, 200);
      assert.equal(body.dish, facts.dish);
      assert.strictEqual(body.nuts, facts.nuts);
      assert.equal(body.question, question);
      assert.equal(body.questionLabel, QUESTIONS[question].label);
      assert.match(body.answer, /[א-ת]/);
    });
  }

  test(`dietary facts for dish ${id}`, async () => {
    assert.equal((await get(`/?dish=${id}&question=vegetarian`)).body.data.vegetarian, facts.vegetarian);
    assert.equal((await get(`/?dish=${id}&question=gluten`)).body.data.containsGluten, facts.gluten);
    assert.equal((await get(`/?dish=${id}&question=dairy`)).body.data.containsDairy, facts.dairy);
  });

  test(`allergen lists of dish ${id} only name listed ingredients`, () => {
    const d = DISHES[id];
    for (const item of [...d.nuts, ...d.gluten, ...d.dairy]) {
      assert.ok(d.ingredients.some((i) => i.includes(item)), `${item} missing from ingredients`);
    }
  });
}

const errors = [
  ["/?dish=4", 404, "unknown_dish"],
  ["/?dish=0", 404, "unknown_dish"],
  ["/?dish=abc", 400, "invalid_dish"],
  ["/?dish=", 400, "invalid_dish"],
  ["/?dish=-1", 400, "invalid_dish"],
  ["/?dish=1.5", 400, "invalid_dish"],
  ["/?dish=__proto__", 400, "invalid_dish"],
  ["/?question=nuts", 400, "missing_dish"],
  ["/?dish=1&question=price", 400, "unknown_question"],
  ["/?dish=1&question=constructor", 400, "unknown_question"],
  ["/?dish=1&question=", 400, "unknown_question"],
  ["/menu", 404, "not_found"],
];
for (const [path, status, code] of errors) {
  test(`${path} -> ${status} ${code}`, async () => {
    const { res, body } = await get(path);
    assert.equal(res.status, status);
    assert.equal(body.code, code);
    assert.match(body.error, /[א-ת]/);
    assert.equal(res.headers.get("access-control-allow-origin"), "*");
  });
}

test("POST on the menu is 405 with Allow", async () => {
  const res = await call("/?dish=1", { method: "POST" });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get("allow"), "GET, HEAD, OPTIONS");
});

test("OPTIONS preflight", async () => {
  const res = await call("/?dish=1", { method: "OPTIONS" });
  assert.equal(res.status, 204);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
});

test("HEAD has headers and no body", async () => {
  const res = await call("/?dish=1", { method: "HEAD" });
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "");
});

test("counter: GET reads, POST adds one", async () => {
  const store = new Map();
  const env = { VISITS: { get: async (k) => store.get(k) ?? null, put: async (k, v) => void store.set(k, v) } };
  const read = async (method) => (await (await call("/count", { method }, env)).json()).visits;
  assert.equal(await read("GET"), 0);
  assert.equal(await read("POST"), 1);
  assert.equal(await read("POST"), 2);
  assert.equal(await read("GET"), 2);
});

test("counter keeps the stored number when KV refuses a write", async () => {
  const env = { VISITS: { get: async () => "7", put: async () => { throw new Error("429"); } } };
  const res = await call("/count", { method: "POST" }, env);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).visits, 7);
});
test("counter without KV answers 503", async () => assert.equal((await call("/count")).status, 503));
