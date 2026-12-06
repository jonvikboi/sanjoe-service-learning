import { AIProvider, AIServiceResponse, MathExplanationRequest, LanguageAssistanceRequest } from "./provider";

/**
 * NVIDIA NIM provider implementation.
 * Uses NVIDIA API catalog endpoints (OpenAI-compatible chat completions).
 * Server-side only; zero student PII transmitted.
 */
export class NvidiaAIProvider implements AIProvider {
  name = "nvidia" as const;
  private apiKey: string | undefined;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.NVIDIA_API_KEY;
  }

  async generateMathExplanation(req: MathExplanationRequest): Promise<AIServiceResponse> {
    if (!this.apiKey) {
      return {
        success: false,
        provider: "nvidia",
        content: "",
        error: "NVIDIA_API_KEY is not configured.",
      };
    }

    const systemPrompt = `You are a school math tutor. You must return valid JSON with keys: "problem", "method", "steps" (string array), and "finalAnswer".
Never add introductory or concluding text outside the JSON.`;

    const userPrompt = `Problem: ${req.problem}
Grade Level: ${req.gradeLevel || "Middle School"}
Pre-computed Authoritative Result: ${req.computedResult || "To be determined"}
Provide a structured step-by-step pedagogical explanation matching the pre-computed authoritative result.`;

    try {
      const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-3.5-lightning-30b-a3b",
          temperature: 0.1,
          max_tokens: 800,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(10000), // 10s timeout
      });

      if (!response.ok) {
        return {
          success: false,
          provider: "nvidia",
          content: "",
          error: `NVIDIA NIM responded with status ${response.status}.`,
        };
      }

      const data = await response.json();
      return {
        success: true,
        provider: "nvidia",
        content: data.choices?.[0]?.message?.content || "",
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
        },
      };
    } catch (err: unknown) {
      return {
        success: false,
        provider: "nvidia",
        content: "",
        error: err instanceof Error ? err.message : "Error contacting NVIDIA NIM",
      };
    }
  }

  async generateLanguageAssistance(req: LanguageAssistanceRequest): Promise<AIServiceResponse> {
    if (!this.apiKey) {
      return {
        success: false,
        provider: "nvidia",
        content: "",
        error: "NVIDIA_API_KEY is not configured.",
      };
    }

    try {
      const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-3.5-lightning-30b-a3b",
          temperature: 0.2,
          max_tokens: 600,
          messages: [
            {
              role: "system",
              content: "You are a multilingual language assistant for school students in Bengaluru learning English, Kannada, and Hindi. Respond strictly in valid JSON format.",
            },
            {
              role: "user",
              content: `Language: ${req.language}, Task: ${req.task}, Query: ${req.query}`,
            },
          ],
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        return {
          success: false,
          provider: "nvidia",
          content: "",
          error: `NVIDIA NIM status ${response.status}`,
        };
      }

      const data = await response.json();
      return {
        success: true,
        provider: "nvidia",
        content: data.choices?.[0]?.message?.content || "",
      };
    } catch (err: unknown) {
      return {
        success: false,
        provider: "nvidia",
        content: "",
        error: err instanceof Error ? err.message : "Error contacting NVIDIA NIM",
      };
    }
  }
}
