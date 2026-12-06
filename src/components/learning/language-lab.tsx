"use client";

import { useState, type FormEvent } from "react";
import { grammar, languages, phrases, tags, translatePhrase, type Language } from "@/lib/ai/language-lessons";

const panel = "rounded-2xl border border-[var(--color-school-border)] bg-white p-5";
const field = "rounded-lg border border-slate-300 p-2";
const button = "rounded-lg border border-slate-400 px-3 py-2 text-left hover:bg-slate-50 disabled:opacity-60";

function Practice({ language }: { language: Language }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [grammarChoice, setGrammarChoice] = useState<number | null>(null);
  const lesson = grammar[language];
  const gloss = language === "English" ? "Kannada" : "English";
  const phrase = phrases[index];
  const options = [0, 1, 2].map(i => phrases[(index + i + phrases.length - (index % 3)) % phrases.length][language]);
  return <>
    <section className={panel} aria-labelledby="vocabulary-heading">
      <h2 id="vocabulary-heading" className="text-xl font-semibold">Vocabulary and useful phrases</h2>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {phrases.map(row => <div key={row.English} className="rounded-lg bg-slate-50 p-3">
          <dt lang={tags[language]} className="font-semibold">{row[language]}</dt><dd lang={tags[gloss]}>{row[gloss]}</dd>
        </div>)}
      </dl>
    </section>
    <section className={panel} aria-labelledby="grammar-heading">
      <h2 id="grammar-heading" className="text-xl font-semibold">Grammar practice</h2>
      <p className="mt-2">{lesson.rule}</p>
      <ul className="mt-2 list-inside list-disc" lang={tags[language]}>{lesson.examples.map(example => <li key={example}>{example}</li>)}</ul>
      <p className="mt-4 font-semibold">{lesson.prompt}</p>
      <div className="mt-2 flex flex-wrap gap-2">{lesson.choices.map((label, i) =>
        <button type="button" className={button} key={label} lang={tags[language]} onClick={() => setGrammarChoice(i)}>{label}</button>)}</div>
      <p className="mt-2" role="status">{grammarChoice === null ? "" : grammarChoice === lesson.correct ? "Correct." : "Not quite. Compare the examples and try again."}</p>
    </section>
    <section className={panel} aria-labelledby="quiz-heading">
      <h2 id="quiz-heading" className="text-xl font-semibold">Phrase quiz</h2>
      <p className="mt-2">Choose the {language} match for <strong lang={tags[gloss]}>{phrase[gloss]}</strong>.</p>
      <div className="mt-2 flex flex-wrap gap-2">{options.map(label =>
        <button type="button" className={button} key={label} disabled={choice !== null} lang={tags[language]} onClick={() => {
          setChoice(label); setTotal(total + 1); if (label === phrase[language]) setScore(score + 1);
        }}>{label}</button>)}</div>
      <p className="mt-2" role="status">{choice === null ? "" : choice === phrase[language] ? "Correct." : <>Correct answer: <span lang={tags[language]}>{phrase[language]}</span>.</>}</p>
      <div className="mt-3 flex items-center gap-4">
        <button type="button" className={button} disabled={choice === null} onClick={() => { setIndex((index + 1) % phrases.length); setChoice(null); }}>Next phrase</button>
        <span>Score: {score}/{total}</span>
      </div>
    </section>
  </>;
}

export function LanguageLab() {
  const [language, setLanguage] = useState<Language>("English");
  const [from, setFrom] = useState<Language>("English");
  const [to, setTo] = useState<Language>("Kannada");
  const [query, setQuery] = useState("");
  const [translation, setTranslation] = useState<string | null | undefined>();
  function translate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTranslation(translatePhrase(query, from, to));
  }
  return <div className="mx-auto grid max-w-4xl gap-5">
    <header><p className="text-sm font-semibold uppercase tracking-wide">State curriculum languages</p>
      <h1 className="mt-1 text-3xl font-bold">Language Lab</h1>
      <p className="mt-2">Practise English, Kannada and Hindi with an offline starter lesson.</p>
      <label className="mt-3 flex items-center gap-2">Lesson language
        <select className={field} value={language} onChange={e => setLanguage(e.target.value as Language)}>
          {languages.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
    </header>
    <Practice key={language} language={language} />
    <section className={panel} aria-labelledby="translate-heading">
      <h2 id="translate-heading" className="text-xl font-semibold">Phrase lookup</h2>
      <p className="mt-2">Matches only phrases in this lesson. No free-text translation or external service.</p>
      <form onSubmit={translate} className="mt-3 grid gap-3">
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2">From <select className={field} value={from} onChange={e => { setFrom(e.target.value as Language); setTranslation(undefined); }}>
            {languages.map(name => <option key={name}>{name}</option>)}</select></label>
          <label className="flex items-center gap-2">To <select className={field} value={to} onChange={e => { setTo(e.target.value as Language); setTranslation(undefined); }}>
            {languages.map(name => <option key={name}>{name}</option>)}</select></label>
        </div>
        <div className="flex flex-wrap gap-2"><label className="grid flex-1 gap-1">Lesson phrase
          <input className={field} required maxLength={120} lang={tags[from]} value={query} onChange={e => { setQuery(e.target.value); setTranslation(undefined); }} /></label>
          <button className={button + " self-end"} type="submit">Look up</button></div>
        <p role="status">{translation === null ? "That phrase isn’t in the lesson. Try one from the vocabulary list." : translation !== undefined ? <span lang={tags[to]}>{translation}</span> : ""}</p>
      </form>
    </section>
  </div>;
}
