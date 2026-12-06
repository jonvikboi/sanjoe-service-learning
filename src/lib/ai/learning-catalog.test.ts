import assert from "node:assert/strict";
import { test } from "node:test";
import { filterLearningCatalog, loadLearningCatalog } from "./learning-catalog";

test("filters starter lessons by category and case-insensitive terms", async () => {
  const items = await loadLearningCatalog("learning");
  assert.equal(new Set(items.map((item) => item.category)).size, 6);
  assert.deepEqual(filterLearningCatalog(items, "  SHADOW light ", "Science").map((item) => item.id), ["shadows"]);
  assert.equal(filterLearningCatalog(items, "shadow", "Health").length, 0);
  assert.equal(filterLearningCatalog(items, "absent search", "").length, 0);
});

test("allows a different content source and keeps career URLs on official domains", async () => {
  const items = await loadLearningCatalog("career");
  const urls = items.flatMap((item) => item.url ? [new URL(item.url).hostname] : []);
  assert.deepEqual(urls, ["www.education.gov.in", "socialjustice.gov.in", "socialjustice.gov.in", "scholarships.gov.in", "olympiads.hbcse.tifr.res.in", "ncs.gov.in"]);
  assert.deepEqual(await loadLearningCatalog("career", async () => []), []);
});


test("every learning category has multiple well-formed quiz questions", async () => {
  const items = await loadLearningCatalog("learning");
  for (const item of items) {
    assert.ok(item.quiz && item.quiz.length >= 2, item.category);
    for (const question of item.quiz) {
      assert.equal(new Set(question.options).size, question.options.length);
      assert.ok(question.answer >= 0 && question.answer < question.options.length);
    }
  }
});