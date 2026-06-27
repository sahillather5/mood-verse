import { GoogleGenerativeAI } from "@google/generative-ai";

export const GEMINI_MODEL = "gemini-2.5-flash";

export function getGeminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY;
}

export async function generateAIResponse(prompt: string, personality: string): Promise<string> {
  const apiKey = getGeminiApiKey();
  console.log("Key check:", apiKey?.slice(0, 5));

  if (!apiKey) {
    throw new Error("Missing Gemini API key. Set GEMINI_API_KEY in .env.local");
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL }, { apiVersion: "v1" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();

    if (!text || text.trim().length === 0) {
      throw new Error("Gemini returned an empty response.");
    }

    return text.trim();
  } catch (error) {
    console.error(`[Gemini ${personality}] request failed:`, error);
    return "Sorry, I couldn't generate a response at this time. Please try again.";
  }
}
