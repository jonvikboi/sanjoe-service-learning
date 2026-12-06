export interface AIServiceResponse {
  success: boolean;
  content: string;
  provider: "mock" | "groq" | "nvidia" | "gemini";
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
  error?: string;
}

export interface MathExplanationRequest {
  problem: string;
  gradeLevel?: string;
  topic?: string;
  computedResult?: string;
}

export interface LanguageAssistanceRequest {
  language: "English" | "Kannada" | "Hindi";
  query: string;
  task: "translate" | "grammar_check" | "vocabulary_drill";
}

export interface AIProvider {
  name: "mock" | "groq" | "nvidia" | "gemini";
  generateMathExplanation(req: MathExplanationRequest): Promise<AIServiceResponse>;
  generateLanguageAssistance(req: LanguageAssistanceRequest): Promise<AIServiceResponse>;
}

/**
 * Returns the configured AI provider based on environment variables.
 * Defaults securely to "mock" for offline operation without API keys.
 */
export async function getAIProvider(): Promise<AIProvider> {
  const providerType = (process.env.AI_PROVIDER || "mock").toLowerCase().trim();

  if (providerType === "groq" && process.env.GROQ_API_KEY) {
    const { GroqAIProvider } = await import("./groq");
    return new GroqAIProvider();
  }

  if (providerType === "nvidia" && process.env.NVIDIA_API_KEY) {
    const { NvidiaAIProvider } = await import("./nvidia");
    return new NvidiaAIProvider();
  }

  // Default fallback is always the offline mock provider
  const { MockAIProvider } = await import("./mock");
  return new MockAIProvider();
}
