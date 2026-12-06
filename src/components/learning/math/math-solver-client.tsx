"use client";

import { useRef, useState } from "react";
import {
  Calculator,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { AI_DEMO_PROBLEM, type MathSolveResponse, type MathStepExplanation } from "@/lib/validators/math";

const EXAMPLE_PROBLEMS = [
  { label: "Arithmetic & BODMAS", expr: "25 + 4 * (12 - 7) / 2" },
  { label: "Linear Equation with Brackets", expr: AI_DEMO_PROBLEM },
  { label: "Square Root & Power", expr: "sqrt(144) + 3^3" },
  { label: "Percentages", expr: "15% of 240" },
  { label: "Fractions & Order", expr: "(3/4) + (5/8) * 16" },
  { label: "Algebraic Isolation", expr: "3y - 9 = 21" },
];

export function MathSolverClient() {
  const [problem, setProblem] = useState("");
  const [gradeLevel, setGradeLevel] = useState("8th Standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<MathStepExplanation | null>(null);
  const [alternate, setAlternate] = useState<MathSolveResponse["alternateExplanation"]>();
  const [alternateLoading, setAlternateLoading] = useState(false);
  const alternateRequest = useRef<AbortController | null>(null);

  function clearAlternate() {
    alternateRequest.current?.abort();
    alternateRequest.current = null;
    setAlternate(undefined);
    setAlternateLoading(false);
  }

  async function explainAnotherWay() {
    if (alternateRequest.current) return;
    const controller = new AbortController();
    alternateRequest.current = controller;
    setAlternateLoading(true);
    setAlternate(undefined);
    try {
      const res = await fetch("/api/math/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem: AI_DEMO_PROBLEM, requestAlternate: true }),
        signal: controller.signal,
      });
      const data: MathSolveResponse = await res.json();
      if (!controller.signal.aborted) setAlternate(res.ok ? data.alternateExplanation ?? null : null);
    } catch {
      if (!controller.signal.aborted) setAlternate(null);
    } finally {
      if (alternateRequest.current === controller) {
        alternateRequest.current = null;
        setAlternateLoading(false);
      }
    }
  }


  const handleSolve = async (expressionToSolve?: string) => {
    const expr = expressionToSolve || problem;
    if (!expr.trim()) {
      setError("Please enter a mathematical expression or equation.");
      return;
    }

    clearAlternate();
    setLoading(true);
    setError(null);
    setResult(null);
    setExplanation(null);


    try {
      const res = await fetch("/api/math/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problem: expr,
          gradeLevel,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "Failed to calculate solution. Please check expression syntax.");
        return;
      }

      setResult(data.result);
      setExplanation(data.explanation);

    } catch {
      setError("Network error connecting to Math Solver service. Ensure server is active.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    clearAlternate();
    setProblem("");
    setError(null);
    setResult(null);
    setExplanation(null);

  };

  const handleSelectExample = (expr: string) => {
    setProblem(expr);
    handleSolve(expr);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#12324D] to-[#2C5D7D] text-white p-6 rounded-2xl shadow-md border border-[#12324D]/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold tracking-wider text-[#F4C7C3] mb-2 uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Math made clearer
            </div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-white tracking-tight">
              Step-by-Step Math Solver
            </h1>
            <p className="text-sm text-white/80 mt-1 max-w-2xl">
              See what to do, why it works, and how to check your answer. Try arithmetic, fractions, percentages, powers, roots, or linear equations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-white/30 text-white bg-white/5 py-1 px-3">
              Classes 6 – 10
            </Badge>
            <Badge variant="terracotta" className="py-1 px-3">
              No AI guesses
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Problem Input & Controls */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 border-[#E6D9D4] bg-white shadow-sm rounded-xl">
            <h2 className="text-base font-semibold text-[#12324D] mb-3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#C75A4B]" />
              Enter Mathematical Expression
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="math-grade" className="block text-xs font-medium text-[#1F2328]/70 mb-1">
                  Your class
                </label>
                <select
                  id="math-grade"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="w-full text-sm rounded-lg border border-[#E6D9D4] px-3 py-2 bg-[#FAF7F3] text-[#1F2328] focus:outline-none focus:ring-2 focus:ring-[#2C5D7D]"
                >
                  <option value="6th Standard">Class 6 or below</option>
                  <option value="7th Standard">Class 7</option>
                  <option value="8th Standard">Class 8</option>
                  <option value="9th Standard">Class 9</option>
                  <option value="10th Standard">Class 10</option>
                </select>
                <p className="mt-1 text-xs text-[#1F2328]/70">Classes 8 and below get extra reminders about the rules.</p>
              </div>

              <div>
                <label htmlFor="math-problem" className="block text-xs font-medium text-[#1F2328]/70 mb-1">
                  Math problem
                </label>
                <textarea
                  id="math-problem"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  placeholder="e.g. 2x + 5 = 15 or 25 + 4 * (12 - 7) / 2"
                  rows={3}
                  className="w-full text-sm rounded-lg border border-[#E6D9D4] p-3 font-mono bg-[#FAF7F3] text-[#1F2328] placeholder-[#1F2328]/40 focus:outline-none focus:ring-2 focus:ring-[#2C5D7D]"
                />
              </div>

              {/* Quick Symbol Insert Buttons */}
              <div>
                <span className="text-xs text-[#1F2328]/60 mb-1.5 block">Quick Operators:</span>
                <div className="flex flex-wrap gap-1.5">
                  {["+", "-", "*", "/", "^", "sqrt(", "% of ", "(", ")", "="].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => setProblem((prev) => prev + sym)}
                      className="px-2.5 py-1 text-xs font-mono bg-[#FAF7F3] hover:bg-[#E6D9D4]/60 border border-[#E6D9D4] rounded text-[#12324D] transition-colors"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Button
                  onClick={() => handleSolve()}
                  disabled={loading || !problem.trim()}
                  className="flex-1 bg-[#C75A4B] hover:bg-[#b04b3e] text-white font-medium"
                >
                  <Calculator className="w-4 h-4 mr-2" />
                  {loading ? "Calculating..." : "Solve Step-by-Step"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  aria-label="Reset math solver"
                  disabled={loading || (!problem && !result && !error)}
                  className="border-[#E6D9D4] text-[#12324D] hover:bg-[#FAF7F3]"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Preset Example Problems */}
          <Card className="p-5 border-[#E6D9D4] bg-white shadow-sm rounded-xl">
            <h3 className="text-sm font-semibold text-[#12324D] mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2C5D7D]" />
              Syllabus Example Problems
            </h3>
            <div className="space-y-2">
              {EXAMPLE_PROBLEMS.map((item) => (
                <button
                  key={item.label}
                  disabled={loading}
                  onClick={() => handleSelectExample(item.expr)}
                  className="w-full text-left p-2.5 rounded-lg border border-[#E6D9D4]/80 hover:border-[#2C5D7D] hover:bg-[#FAF7F3] transition-all flex items-center justify-between group"
                >
                  <div>
                    <div className="text-xs font-medium text-[#12324D] group-hover:text-[#2C5D7D]">
                      {item.label}
                    </div>
                    <div className="text-xs font-mono text-[#1F2328]/70 mt-0.5">
                      {item.expr}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px] text-[#2C5D7D] border-[#2C5D7D]/30 group-hover:bg-[#2C5D7D] group-hover:text-white transition-colors">
                    Try
                  </Badge>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Solution & Explanation Area */}
        <div className="lg:col-span-7">
          {loading && (
            <Card className="p-12 border-[#E6D9D4] bg-white rounded-xl shadow-sm flex items-center justify-center">
              <LoadingState message="Calculating the answer and showing each step..." />
            </Card>
          )}

          {!loading && error && (
            <Card className="p-6 border-red-200 bg-red-50/70 rounded-xl shadow-sm text-red-900">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-sm text-red-800">Calculation Error</h3>
                  <p className="text-sm mt-1 text-red-700">{error}</p>
                  <p className="text-xs text-red-600/80 mt-3">
                    Tip: Ensure matched parentheses, valid variable names (e.g. x, y), and supported operators (+, -, *, /, ^, sqrt).
                  </p>
                </div>
              </div>
            </Card>
          )}

          {!loading && !error && !result && (
            <Card className="p-8 border-[#E6D9D4] bg-white rounded-xl shadow-sm">
              <EmptyState
                icon={HelpCircle}
                title="No Problem Entered Yet"
                description="Type an arithmetic expression, linear equation, or select one of the syllabus example problems to view full step-by-step reasoning."
                actionLabel="Try 3(x + 2) = 15"
                onAction={() => handleSelectExample(AI_DEMO_PROBLEM)}
              />
            </Card>
          )}

          {!loading && !error && result && explanation && (
            <div className="space-y-4">
              <Card className="relative overflow-hidden rounded-2xl border-emerald-400/40 bg-gradient-to-br from-[#092b36] via-[#12324D] to-[#106258] p-6 text-white shadow-lg sm:p-8">
                <Sparkles aria-hidden="true" className="pointer-events-none absolute right-5 top-5 h-24 w-24 text-emerald-200/20" />
                <div role="status" className="relative">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-200 px-3 py-1 text-sm font-bold text-emerald-950">
                    <CheckCircle2 aria-hidden="true" size={16} /> Problem solved
                  </span>
                  <p className="mt-4 break-words font-mono text-sm text-emerald-100">{explanation.problem}</p>
                  <p className="mt-1 break-words text-3xl font-bold tracking-tight text-white sm:text-5xl">{result}</p>
                  <p className="mt-3 text-sm text-white/85">See how we got there below.</p>
                </div>
              </Card>

              {/* Step-by-Step Pedagogical Explanation */}
              <Card className="p-6 border-[#E6D9D4] bg-white rounded-xl shadow-sm space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-serif font-bold text-[#12324D]">
                      How to solve it
                    </h3>
                    <Badge className="bg-[#12324D] text-white text-xs">
                      {explanation.method}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#1F2328]/70 mt-1">
                    Read one step at a time and try it on paper.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  {explanation.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-[#FAF7F3] border border-[#E6D9D4]/70 flex items-start gap-3 hover:bg-[#F4C7C3]/15 transition-colors"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#12324D] text-white text-xs flex items-center justify-center shrink-0 font-medium mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-sm text-[#1F2328] font-sans leading-relaxed">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-[#FAF7F3] border border-[#E6D9D4] flex items-center justify-between text-xs text-[#1F2328]/80 mt-4">
                  <span>Tip: Try the same steps with your own numbers.</span>
                  <span className="font-semibold text-[#12324D]">Sanjoe Sadan Convent School LMS</span>
                </div>
              </Card>

              {explanation.problem.replace(/\s/g, "") === AI_DEMO_PROBLEM.replace(/\s/g, "") && (
                <Card className="space-y-3 rounded-xl border border-[#2C5D7D]/25 bg-white p-5">
                  <h3 className="font-semibold text-[#12324D]">Try a different explanation</h3>
                  <p className="text-sm text-[#1F2328]/75">Optional AI demo for this built-in example only. Your own problems are never sent to the provider.</p>
                  <Button type="button" variant="outline" onClick={explainAnotherWay} disabled={alternateLoading || !!alternate}>
                    <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
                    {alternateLoading ? "Getting an explanation…" : "Explain it another way"}
                  </Button>
                  <div aria-live="polite">
                    {alternate === null && <p className="text-sm text-[#1F2328]/75">The AI explanation isn’t available right now. The worked solution above still works.</p>}
                    {alternate && <>
                      <p className="text-sm font-semibold text-[#2C5D7D]">AI explanation via {alternate.provider === "groq" ? "Groq" : "NVIDIA"}. Use the worked solution above to check it.</p>
                      <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-[#1F2328]">
                        {alternate.steps.map((step, idx) => <li key={idx}>{step}</li>)}
                      </ol>
                    </>}
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
