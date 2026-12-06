import test from "node:test";
import assert from "node:assert/strict";
import { evaluateMathExpression, solveMathProblem } from "./math";

test("solves with useful working steps", () => {
  const result = evaluateMathExpression("2 + 3 * 4");
  assert.equal(result.result, "14");
  assert.ok(result.steps.some((step) => /3 × 4 → 12/.test(step)));
  assert.equal(evaluateMathExpression("15% of 240").result, "36");
  assert.equal(evaluateMathExpression("sqrt(144) + 3^3").result, "39");
  assert.equal(evaluateMathExpression("√64 − 2").result, "6");
  assert.equal(evaluateMathExpression("(3/4) + (5/8) * 16").result, "10.75");
});

test("guides students through brackets, balanced operations and a check", async () => {
  const lower = await solveMathProblem("3(x + 2) = 15", "6th Standard");
  const upper = await solveMathProblem("3(x + 2) = 15", "10th Standard");
  assert.equal(lower.result, "x = 3");
  assert.equal(upper.result, lower.result);
  const steps = lower.explanation?.steps.join(" ") ?? "";
  assert.match(steps, /balance/);
  assert.match(steps, /multiply every term/);
  assert.match(steps, /3x \+ 6 = 15/);
  assert.match(steps, /Subtract 6 on both sides/);
  assert.match(steps, /Divide both sides by 3/);
  assert.match(steps, /both sides equal 15/);
  assert.ok((upper.explanation?.steps.length ?? 0) < (lower.explanation?.steps.length ?? 0));
  assert.equal(evaluateMathExpression("5 − 2x = 1").result, "x = 2");
  assert.equal(evaluateMathExpression("2 × x = 8").result, "x = 4");
});

test("invalid and unsupported math fails explicitly", () => {
  for (const input of ["1/0", "sqrt(-1)", "x^2=4", "sin(1)", "2+".repeat(151)]) {
    assert.throws(() => evaluateMathExpression(input));
  }
});

test("solver sends no work to external providers", async () => {
  const result = await solveMathProblem("3x=1");
  assert.equal(result.provider, "deterministic");
  assert.equal(result.explanation?.finalAnswer, "x = 1/3");
  assert.equal(result.explanation?.isDeterministicOnly, true);
});
