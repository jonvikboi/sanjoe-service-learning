import { AIProvider, AIServiceResponse, MathExplanationRequest, LanguageAssistanceRequest } from "./provider";

/**
 * Deterministic offline AI provider for SadanLearn.
 * Functions 100% offline with zero API keys and zero internet access.
 */
export class MockAIProvider implements AIProvider {
  name = "mock" as const;

  async generateMathExplanation(req: MathExplanationRequest): Promise<AIServiceResponse> {
    const problem = req.problem.trim();
    const result = req.computedResult || "See steps below";

    // Pedagogical step explanation generator based on problem characteristics
    let method = "Arithmetic & Order of Operations (BODMAS/PEMDAS)";
    const steps: string[] = [];

    if (problem.includes("=")) {
      method = "Linear Algebraic Balancing & Isolation";
      steps.push("Step 1: Identify given equation: " + problem);
      steps.push("Step 2: Balance terms by placing variable expressions on the left and numerical constants on the right.");
      steps.push("Step 3: Perform inverse operations across the equality sign.");
      steps.push("Step 4: Simplify both sides to isolate the variable.");
    } else if (problem.includes("^") || problem.toLowerCase().includes("sqrt")) {
      method = "Exponents and Radicals Evaluation";
      steps.push("Step 1: Identify powers and root operations in the expression: " + problem);
      steps.push("Step 2: Simplify terms within brackets first according to order of operations.");
      steps.push("Step 3: Evaluate exponents and square roots.");
      steps.push("Step 4: Execute remaining multiplications and additions.");
    } else if (problem.includes("%")) {
      method = "Percentage Conversion & Proportion";
      steps.push("Step 1: Express percentage as a fraction with denominator 100.");
      steps.push("Step 2: Multiply the fractional value by the target quantity.");
      steps.push("Step 3: Reduce terms and evaluate the product.");
    } else {
      steps.push("Step 1: Parse expression and verify operator precedence (BODMAS: Brackets, Orders, Division/Multiplication, Addition/Subtraction).");
      steps.push("Step 2: Calculate grouped expressions inside parentheses first.");
      steps.push("Step 3: Execute multiplications and divisions from left to right.");
      steps.push("Step 4: Execute additions and subtractions from left to right.");
    }

    steps.push(`Step ${steps.length + 1}: Arrive at the verified solution.`);

    return {
      success: true,
      provider: "mock",
      content: JSON.stringify({
        problem,
        method,
        steps,
        finalAnswer: result,
      }),
    };
  }

  async generateLanguageAssistance(req: LanguageAssistanceRequest): Promise<AIServiceResponse> {
    return {
      success: true,
      provider: "mock",
      content: JSON.stringify({
        language: req.language,
        input: req.query,
        translation: `[Offline Translation - ${req.language}]: ${req.query}`,
        grammarTip: "Match subject-verb agreement and respect sentence honorifics.",
      }),
    };
  }
}

export const mockAI = new MockAIProvider();
