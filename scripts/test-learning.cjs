/* eslint-disable @typescript-eslint/no-require-imports -- Local CommonJS test harness, not app runtime. */
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const assert = require("node:assert/strict");
const { test } = require("node:test");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const source = (...parts) => path.join(root, "src", ...parts);
const load = Module._load;
let session = null;

// Use the real Next request/response classes. Substitute only the session lookup to
// check role decisions without starting a browser, database, or live provider.
Module._load = function (name, parent, ...rest) {
  if (name === "@/lib/auth") return { getSession: async () => session };
  if (name.startsWith("@/")) return load.call(this, source(name.slice(2)), parent, ...rest);
  return load.call(this, name, parent, ...rest);
};
Module._extensions[".ts"] = (mod, file) => mod._compile(ts.transpileModule(
  fs.readFileSync(file, "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } },
).outputText, file);

for (const name of ["linear-equation", "math", "study-planner", "language-lessons", "learning-catalog"]) {
  require(source("lib", "ai", name + ".test.ts"));
}

test("math route enforces role, validates requests and returns authoritative steps", async () => {
  const { NextRequest } = require("next/server");
  const { POST } = require(source("app", "api", "math", "solve", "route.ts"));
  const send = (body) => POST(new NextRequest("http://localhost/api/math/solve", {
    method: "POST", headers: { "content-type": "application/json" }, body,
  }));
  const problem = JSON.stringify({ problem: "3(x+2)=15" });
  assert.equal((await send(problem)).status, 401);
  session = { id: "fixture-teacher", role: "TEACHER" };
  assert.equal((await send(problem)).status, 403);
  session = { id: "fixture-student", role: "STUDENT" };
  assert.equal((await send("{")).status, 400);
  assert.equal((await send(JSON.stringify({ problem: "" }))).status, 400);
  assert.equal((await send(JSON.stringify({ problem: "x^2=4" }))).status, 422);
  const response = await send(problem);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.provider, "deterministic");
  assert.equal(body.result, "x = 3");
  assert.equal(body.result, body.explanation.finalAnswer);
  assert.ok(body.explanation.steps.length >= 3);
  assert.equal((await send(JSON.stringify({ problem: " ".repeat(4500) }))).status, 413);
});


test("optional AI demo accepts matching output, rejects mismatches and preserves the local solution on failure", async () => {
  const { NextRequest } = require("next/server");
  const { POST } = require(source("app", "api", "math", "solve", "route.ts"));
  const savedFetch = globalThis.fetch;
  const savedProvider = process.env.AI_PROVIDER;
  const savedKey = process.env.GROQ_API_KEY;
  const send = (problem, requestAlternate = true) => POST(new NextRequest("http://localhost/api/math/solve", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ problem, requestAlternate, gradeLevel: "PRIVATE_GRADE_FIXTURE" }),
  })).then((r) => r.json());
  session = { id: "PRIVATE_SESSION_FIXTURE", role: "STUDENT" };
  let outgoing = 0;
  let mode = "match";
  try {
    process.env.AI_PROVIDER = "groq";
    process.env.GROQ_API_KEY = "not-a-real-key";
    globalThis.fetch = async (url, options) => {
      outgoing++;
      assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
      assert.match(options.body, /3\(x \+ 2\) = 15/);
      assert.doesNotMatch(options.body, /PRIVATE_/);
      if (mode === "failure") throw new Error("Simulated provider outage");
      const content = JSON.stringify({ finalAnswer: mode === "match" ? "x=3" : "x=8", steps: ["Divide both sides by 3.", "Subtract 2 on both sides."] });
      return Response.json({ choices: [{ message: { content } }] });
    };
    assert.ok((await send("3(x+2)=15", false)).explanation.steps.length > 0);
    assert.equal((await send("2x=16")).alternateExplanation, null);
    assert.equal(outgoing, 0);
    const accepted = await send("3(x+2)=15");
    assert.equal(accepted.alternateExplanation.provider, "groq");
    assert.equal(accepted.result, "x = 3");
    mode = "wrong";
    assert.equal((await send("3(x+2)=15")).alternateExplanation, null);
    mode = "failure";
    const fallback = await send("3(x+2)=15");
    assert.equal(fallback.alternateExplanation, null);
    assert.deepEqual(fallback.explanation, accepted.explanation);
    assert.equal(fallback.result, "x = 3");
    delete process.env.GROQ_API_KEY;
    assert.equal((await send("3(x+2)=15")).alternateExplanation, null);
    assert.equal(outgoing, 3);
  } finally {
    globalThis.fetch = savedFetch;
    if (savedKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = savedKey;
    if (savedProvider === undefined) delete process.env.AI_PROVIDER; else process.env.AI_PROVIDER = savedProvider;
    session = null;
  }
});

if (process.argv.includes("--live")) {
  for (const provider of ["groq", "nvidia"]) test("live synthetic math demo: " + provider, async () => {
    const { NextRequest } = require("next/server");
    const { POST } = require(source("app", "api", "math", "solve", "route.ts"));
    const saved = process.env.AI_PROVIDER;
    process.env.AI_PROVIDER = provider;
    session = { id: "live-demo-fixture", role: "STUDENT" };
    try {
      const result = await POST(new NextRequest("http://localhost/api/math/solve", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ problem: "3(x + 2) = 15", requestAlternate: true }),
      })).then((r) => r.json());
      assert.equal(result.result, "x = 3");
      assert.equal(result.alternateExplanation?.provider, provider, "Provider did not return a usable alternate explanation");
    } finally {
      if (saved === undefined) delete process.env.AI_PROVIDER; else process.env.AI_PROVIDER = saved;
      session = null;
    }
  });
}
