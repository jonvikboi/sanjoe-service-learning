"use client";

import { useState } from "react";
import Link from "next/link";
import { filterLearningCatalog, type CatalogItem } from "@/lib/ai/learning-catalog";

export function LearningCatalog({ title, intro, items }: { title: string; intro: string; items: readonly CatalogItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const categories = [...new Set(items.map((item) => item.category))];
  const visible = filterLearningCatalog(items, query, category);
  return (
    <section className="space-y-6 text-[#12324D]">
      <header className="rounded-2xl border border-[#E6D9D4] bg-white p-6">
        <Link href="/student/dashboard" className="underline underline-offset-4">Back to dashboard</Link>
        <h1 className="mt-3 text-3xl font-semibold">{title}</h1>
        <p className="mt-2">{intro}</p>
      </header>
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex min-w-0 flex-1 flex-col gap-1">Search
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="rounded-lg border border-[#E6D9D4] bg-white p-2" />
        </label>
        <label className="flex flex-col gap-1">Category
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-lg border border-[#E6D9D4] bg-white p-2">
            <option value="">All categories</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <p role="status">{visible.length} {visible.length === 1 ? "result" : "results"}</p>
      {visible.length === 0 && <p>No entries match. Try a different search or category.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {visible.map(({ id, title, description, category, action, url, quiz }) => (
          <article key={id} className="space-y-3 rounded-2xl border border-[#E6D9D4] bg-white p-5">
            <p className="text-sm font-semibold text-[#2C5D7D]">{category}</p>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p>{description}</p>
            <p><strong>Try next:</strong> {action}</p>
            {url && <a href={url} target="_blank" rel="noopener noreferrer" className="inline-block font-medium underline underline-offset-4">Open official source (new tab)</a>}
            {quiz?.map((question, questionIndex) => { const key = id + "-" + questionIndex; const correct = answers[key] === question.answer; return <fieldset key={key} className="space-y-2 rounded-lg border border-[#E6D9D4] p-3">
              <legend className="font-semibold">Quick check {questionIndex + 1}</legend>
              <p>{question.question}</p>
              {question.options.map((option, index) => <label key={option} className="flex items-center gap-2">
                <input type="radio" name={key} checked={answers[key] === index} onChange={() => setAnswers((prev) => ({ ...prev, [key]: index }))} /> {option}
              </label>)}
              <p role="status" className={correct ? "rounded-lg bg-emerald-50 p-2 font-medium text-emerald-900 motion-safe:animate-in" : ""}>{answers[key] !== undefined && (correct ? <><span aria-hidden="true">✨ </span>Nice work! {question.explanation}</> : "Not quite. Try another answer.")}</p>
            </fieldset>; })}
          </article>
        ))}
      </div>
    </section>
  );
}
