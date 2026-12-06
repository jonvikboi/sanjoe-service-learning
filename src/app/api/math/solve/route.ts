import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { z } from "zod";
import { AI_DEMO_PROBLEM, MathAlternateExplanationSchema, MathSolveRequestSchema, type MathSolveResponse } from "@/lib/validators/math";
import { getAIProvider } from "@/lib/ai/provider";
import { solveMathProblem } from "@/lib/ai/math";

const failure = (error: string, status: number) =>
  NextResponse.json<MathSolveResponse>({ success: false, error, result: null, explanation: null, provider: "deterministic" }, { status });

const limits = new Map<string, { until: number; count: number }>();
const MAX_BODY_BYTES = 4096;
const AlternatePayload = MathAlternateExplanationSchema.pick({ steps: true }).extend({
  finalAnswer: z.string().max(80),
});

async function getDemoAlternate(verifiedAnswer: string) {
  try {
    const provider = await getAIProvider();
    if (provider.name !== "groq" && provider.name !== "nvidia") return null;
    // Fixed demo data only. Never forward session details, custom input, or profile/grade data.
    const reply = await provider.generateMathExplanation({
      problem: AI_DEMO_PROBLEM, gradeLevel: "Class 8 demo", computedResult: verifiedAnswer,
    });
    if (!reply.success || reply.content.length > 8192) return null;
    const content = reply.content.trim().replace(/^\x60{3}(?:json)?\s*/i, "").replace(/\s*\x60{3}$/, "");
    const parsed = AlternatePayload.safeParse(JSON.parse(content));
    if (!parsed.success || parsed.data.finalAnswer.replace(/\s/g, "") !== verifiedAnswer.replace(/\s/g, "")) return null;
    return { provider: provider.name, steps: parsed.data.steps };
  } catch {
    return null;
  }
}

function reserveRequest(id: string, now: number) {
  const previous = limits.get(id);
  if (previous && previous.until > now) {
    if (previous.count >= 30) return false;
    previous.count++;
    return true;
  }
  if (limits.size >= 512) {
    for (const [key, entry] of limits) if (entry.until <= now) limits.delete(key);
    if (limits.size >= 2048) return false;
  }
  limits.set(id, { until: now + 60_000, count: 1 });
  return true;
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return failure("Sign in to use the Math Solver.", 401);
  if (session.role !== "STUDENT") return failure("The Math Solver is available from a student account.", 403);
  if (!reserveRequest(session.id, Date.now())) return failure("Too many requests. Try again in a minute.", 429);
  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) return failure("Request is too large.", 413);
  if (!req.body) return failure("Enter a math problem.", 400);

  let payload: unknown;
  const reader = req.body.getReader();
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let text = "", bytes = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return failure("Request is too large.", 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    payload = JSON.parse(text + decoder.decode());
  } catch {
    return failure("Request must be readable JSON.", 400);
  } finally {
    reader.releaseLock();
  }

  const parsed = MathSolveRequestSchema.safeParse(payload);
  if (!parsed.success) return failure(parsed.error.issues[0]?.message ?? "Invalid problem.", 400);
  const result = await solveMathProblem(parsed.data.problem, parsed.data.gradeLevel);
  if (parsed.data.requestAlternate) {
    const isDemo = parsed.data.problem.replace(/\s/g, "") === AI_DEMO_PROBLEM.replace(/\s/g, "");
    const alternateExplanation = isDemo && result.success && result.result
      ? await getDemoAlternate(result.result)
      : null;
    return NextResponse.json<MathSolveResponse>({ ...result, alternateExplanation }, { status: result.success ? 200 : 422 });
  }
  return NextResponse.json<MathSolveResponse>(result, { status: result.success ? 200 : 422 });
}
