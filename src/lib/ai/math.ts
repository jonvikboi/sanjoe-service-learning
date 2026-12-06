import { parse, type MathNode } from "mathjs";
import { solveLinearEquation } from "./linear-equation";
import type { MathStepExplanation } from "@/lib/validators/math";

export interface MathSolveResult {
  success: boolean;
  result: string | null;
  explanation: MathStepExplanation | null;
  provider: "deterministic";
  error?: string;
}

const render = (value: number) => Number(value.toPrecision(14)).toString();
const unsupported = () => new Error("Use numbers, brackets, +, -, multiplication, division, powers, square roots, or a one-variable linear equation.");

export function evaluateMathExpression(rawInput: string, gradeLevel?: string): { result: string; isEquation: boolean; steps: string[] } {
  const grade = Number.parseInt(gradeLevel ?? "8", 10);
  const guided = !Number.isFinite(grade) || grade <= 8;
  const input = rawInput.trim().replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/");
  if (!input || input.length > 300) throw new Error("Enter a math problem of 1 to 300 characters.");
  if (input.includes("=")) {
    const { solution, steps } = solveLinearEquation(input, guided);
    return { result: solution, isEquation: true, steps };
  }

  const expression = input.replace(/(\d*\.?\d+)\s*%/g, "($1 / 100)")
    .replace(/\)\s*of\b/gi, ") *").replace(/√\s*(\d*\.?\d+)/g, "sqrt($1)");
  const steps: string[] = [];
  if (guided && /[\d]\s*%/.test(input)) steps.push("Percent means out of 100, so divide the percentage by 100. Here, “of” means multiply.");
  if (expression !== input) steps.push("Rewrite the problem: " + expression + ".");
  if (guided && /\d\s*[+\-]/.test(expression) && /[*/^]/.test(expression)) {
    steps.push("Work inside brackets first. Then do powers, multiplication and division before adding or subtracting.");
  }
  let remaining = 100;
  function walk(node: MathNode): number {
    if (--remaining < 0) throw new Error("The problem is too long. Try splitting it into smaller parts.");
    if (node.type === "ParenthesisNode" && "content" in node) return walk(node.content as MathNode);
    if (node.type === "ConstantNode" && "value" in node && typeof node.value === "number" && Number.isFinite(node.value)) return node.value;
    if (node.type === "FunctionNode" && "fn" in node && "args" in node) {
      const fn = node.fn as { type?: string; name?: string };
      const args = node.args as MathNode[];
      if (fn.type !== "SymbolNode" || fn.name !== "sqrt" || args.length !== 1) throw unsupported();
      const value = walk(args[0]);
      if (value < 0) throw new Error("A negative number has no real square root.");
      const result = Math.sqrt(value);
      steps.push("Find the non-negative number that gives " + render(value) + " when multiplied by itself: √" + render(value) + " = " + render(result) + ".");
      return result;
    }
    if (node.type !== "OperatorNode" || !("args" in node) || !("fn" in node)) throw unsupported();
    const args = node.args as MathNode[];
    if (args.length === 1 && (node.fn === "unaryMinus" || node.fn === "unaryPlus")) {
      const value = walk(args[0]);
      return node.fn === "unaryMinus" ? -value : value;
    }
    if (args.length !== 2) throw unsupported();
    const left = walk(args[0]), right = walk(args[1]);
    let result: number, symbol: string;
    switch (node.fn) {
      case "add": result = left + right; symbol = "+"; break;
      case "subtract": result = left - right; symbol = "−"; break;
      case "multiply": result = left * right; symbol = "×"; break;
      case "divide":
        if (!right) throw new Error("Division by zero is undefined.");
        result = left / right; symbol = "÷"; break;
      case "pow": result = left ** right; symbol = "^"; break;
      default: throw unsupported();
    }
    if (!Number.isFinite(result)) throw new Error("The operation does not have a finite real result.");
    steps.push(render(left) + " " + symbol + " " + render(right) + " → " + render(result) + ".");
    return result;
  }

  const value = walk(parse(expression));
  const result = render(value);
  steps.push((Number(result) === value ? "The answer is " : "Rounded answer: ") + result + ".");
  return { result, steps, isEquation: false };
}

export async function solveMathProblem(problem: string, gradeLevel?: string): Promise<MathSolveResult> {
  try {
    const { result, isEquation, steps } = evaluateMathExpression(problem, gradeLevel);
    return {
      success: true,
      result,
      explanation: {
        problem,
        method: isEquation ? "Linear Equation Balancing" : "Order of Operations",
        steps,
        finalAnswer: result,
        isDeterministicOnly: true,
      },
      provider: "deterministic",
    };
  } catch (error) {
    return { success: false, result: null, explanation: null, provider: "deterministic",
      error: error instanceof SyntaxError ? unsupported().message : error instanceof Error ? error.message : unsupported().message };
  }
}
