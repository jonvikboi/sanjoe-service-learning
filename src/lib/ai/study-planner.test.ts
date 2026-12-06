import assert from "node:assert/strict";
import { test } from "node:test";
import { createStudyPlan } from "./study-planner";

const subject = { id: 1, name: "Math", exam: "2026-12-08", minutes: 95, priority: 2, difficulty: 2 };
test("honors capacity and exam days and splits long sessions", () => {
  const result = createStudyPlan("2026-12-06", 60, [subject, { ...subject, id: 2, name: "English", exam: "2026-12-09", minutes: 45 }]);
  assert.deepEqual(result.blocks.map(({ subject, date, minutes }) => [subject, date, minutes]), [
    ["Math", "2026-12-06", 45], ["Math", "2026-12-06", 15], ["Math", "2026-12-07", 35],
    ["English", "2026-12-07", 25], ["English", "2026-12-08", 20],
  ]);
  assert.equal(new Set(result.blocks.map(({ id }) => id)).size, result.blocks.length);
  assert.deepEqual(result.shortfalls, []);
});
test("reports shortfalls and breaks matching deadlines by priority and difficulty", () => {
  const harder = { ...subject, id: 2, name: "Science", priority: 3, difficulty: 3 };
  const result = createStudyPlan("2026-12-07", 45, [subject, harder]);
  assert.equal(result.blocks[0]?.subject, "Science");
  assert.deepEqual(result.shortfalls, [{ name: "Science", minutes: 50 }, { name: "Math", minutes: 95 }]);
});
test("rejects duplicate, impossible and invalid calendar inputs", () => {
  assert.throws(() => createStudyPlan("2026-02-30", 60, [subject]));
  assert.throws(() => createStudyPlan("2026-12-08", 60, [subject]));
  assert.throws(() => createStudyPlan("2026-12-06", 0, [subject]));
  assert.throws(() => createStudyPlan("2026-12-06", 60, [subject, { ...subject, id: 2, name: " math " }]));
});
