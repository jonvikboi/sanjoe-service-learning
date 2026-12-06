import { test } from "node:test";
import assert from "node:assert/strict";
import { solveLinearEquation } from "./linear-equation";

test("solves common classroom equations", () => {
  for (const [input, answer] of [
    ["5-2x=1", "x = 2"],
    ["3(x+2)=15", "x = 3"],
    ["3x=1", "x = 1/3"],
    ["3x+1=x-5", "x = -3"],
    ["x/3=2", "x = 6"],
    ["2x+1=2x+1", "Infinitely many solutions"],
    ["2x+1=2x+3", "No solution"],
  ]) {
    const result = solveLinearEquation(input);
    assert.equal(result.solution, answer);
    assert.ok(result.steps.length >= 3);
  }
});

test("rejects outside the supported equation grammar", () => {
  for (const input of ["x^2=4", "x+y=1", "1/x=2", "x/0=1", "x=1=2", "x="]) {
    assert.throws(() => solveLinearEquation(input));
  }
});
