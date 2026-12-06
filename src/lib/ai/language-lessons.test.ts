import assert from "node:assert/strict";
import { test } from "node:test";
import { grammar, languages, phrases, translatePhrase } from "./language-lessons";

test("lesson phrases translate in both directions", () => {
  for (const from of languages) for (const to of languages) for (const phrase of phrases) {
    assert.equal(translatePhrase(phrase[from], from, to), phrase[to]);
  }
});

test("lookup normalizes case, spacing and punctuation but never invents a result", () => {
  assert.equal(translatePhrase("  THANK  YOU! ", "English", "Kannada"), "ಧನ್ಯವಾದಗಳು");
  assert.equal(translatePhrase("यह मेरी किताब है", "Hindi", "English"), "This is my book.");
  assert.equal(translatePhrase("not a lesson phrase", "English", "Hindi"), null);
  assert.equal(translatePhrase("  ", "English", "Hindi"), null);
});

test("each language has distinct phrases and a valid grammar answer", () => {
  for (const language of languages) {
    assert.equal(new Set(phrases.map(p => p[language])).size, phrases.length);
    assert.ok(grammar[language].choices[grammar[language].correct]);
    assert.ok(grammar[language].examples.length >= 2);
  }
});
