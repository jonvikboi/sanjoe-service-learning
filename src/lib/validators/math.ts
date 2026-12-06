import { z } from "zod";

export const AI_DEMO_PROBLEM = "3(x + 2) = 15";

export const MathAlternateExplanationSchema = z.object({
  provider: z.enum(["groq", "nvidia"]),
  steps: z.array(z.string().trim().min(1).max(240)).min(2).max(8),
});

/**
 * Validation schema for Math Solver problem input
 */
export const MathSolveRequestSchema = z.object({
  problem: z
    .string()
    .trim()
    .min(1, "Please enter a math problem or expression")
    .max(300, "Math problem must be at most 300 characters"),
  gradeLevel: z.string().trim().max(50).optional(),
  topic: z.string().trim().max(100).optional(),
  requestAlternate: z.boolean().optional(),
});

export type MathSolveRequest = z.infer<typeof MathSolveRequestSchema>;

/**
 * Structured breakdown of a math explanation
 */
export const MathStepExplanationSchema = z.object({
  problem: z.string(),
  method: z.string(),
  steps: z.array(z.string()),
  finalAnswer: z.string(),
  isDeterministicOnly: z.boolean().default(false),
});

export type MathStepExplanation = z.infer<typeof MathStepExplanationSchema>;

/**
 * Math Solve Response Schema
 */
export const MathSolveResponseSchema = z.object({
  success: z.boolean(),
  result: z.string().nullable(),
  explanation: MathStepExplanationSchema.nullable(),
  provider: z.enum(["mock", "groq", "nvidia", "gemini", "deterministic"]),
  alternateExplanation: MathAlternateExplanationSchema.nullable().optional(),
  error: z.string().optional(),
});

export type MathSolveResponse = z.infer<typeof MathSolveResponseSchema>;
