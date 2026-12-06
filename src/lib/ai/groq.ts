import { AIProvider, AIServiceResponse, MathExplanationRequest, LanguageAssistanceRequest } from "./provider";

/**
 * Groq Cloud provider implementation.
 * Uses Groq’s OpenAI-compatible Chat Completions API.
 * Server-side only; zero student PII transmitted.
 */
export class GroqAIProvider implements AIProvider {
  name = "groq" as const;
  private apiKey: string | undefined;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.GROQ_API_KEY;
  }

  async generateMathExplanation(req: MathExplanationRequest): Promise<AIServiceResponse> {
    if (!this.apiKey) {
      return {
        success: false,
        provider: "groq",
        content: "",
        error: "GROQ_API_KEY is not configured.",
      };
    }

    const systemPrompt = `You are a patient, encouraging school math teacher for middle/high school students (Sanjoe Sadan Convent School).
Explain problems pedagogically following strict structure:
- Problem: The verified problem.
- Method: The mathematical principle or concept (e.g. BODMAS, Linear Transposition).
- Steps: An array of concise, numbered step-by-step reasoning steps.
- Final Answer: The exact final answer.

Output format must be valid JSON with keys: "problem", "method", "steps" (string array), "finalAnswer".
Never include Markdown backticks around the JSON. Never provide unannotated direct answers.`;

    const userPrompt = `Problem: ${req.problem}
Grade Level: ${req.gradeLevel || "Middle School (Classes 6-10)"}
Pre-computed Authoritative Result: ${req.computedResult || "To be determined"}
Provide a structured step-by-step pedagogical explanation matching the pre-computed authoritative result.`;

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          temperature: 0.1,
          max_tokens: 800,
          response_format: { type: "json_object" },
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
          provider: "groq",
          content: "",
          error: `Groq API responded with status ${response.status}.`,
        };
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || "";

      return {
        success: true,
        provider: "groq",
        content,
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
        },
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Network error calling Groq";
      return {
        success: false,
        provider: "groq",
        content: "",
        error: message,
      };
    }
  }

  async generateLanguageAssistance(req: LanguageAssistanceRequest): Promise<AIServiceResponse> {
    if (!this.apiKey) {
      return {
        success: false,
        provider: "groq",
        content: "",
        error: "GROQ_API_KEY is not configured.",
      };
    }

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          temperature: 0.2,
          max_tokens: 600,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `You are a multilingual language assistant for school students in Bengaluru learning English, Kannada, and Hindi. Respond strictly in valid JSON format.`,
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
          provider: "groq",
          content: "",
          error: `Groq error status ${response.status}`,
        };
      }

      const data = await response.json();
      return {
        success: true,
        provider: "groq",
        content: data.choices?.[0]?.message?.content || "",
      };
    } catch (err: unknown) {
      return {
        success: false,
        provider: "groq",
        content: "",
        error: err instanceof Error ? err.message : "Error calling Groq",
      };
    }
  }
}
