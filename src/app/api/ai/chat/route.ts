import { NextResponse } from "next/server";
import { generateAIResponse } from "@/lib/ai/gemini";
import { PERSONALITY_SYSTEM_PROMPTS, PERSONALITIES } from "@/lib/ai/personalities";

export const runtime = "nodejs";

type AiConversationItem = {
  role: "user" | "assistant" | "system";
  content: string;
};

type ChatRequestBody = {
  message?: string;
  personality?: string;
  mood?: string;
  conversationHistory?: unknown;
};

function isConversationItem(value: unknown): value is AiConversationItem {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as any).role &&
    typeof (value as any).role === "string" &&
    ["user", "assistant", "system"].includes((value as any).role) &&
    typeof (value as any).content === "string"
  );
}

export async function POST(request: Request) {
  let body: ChatRequestBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { message, personality, mood, conversationHistory } = body;

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Missing message field." }, { status: 400 });
  }

  if (!personality || typeof personality !== "string" || !PERSONALITIES.includes(personality as any)) {
    return NextResponse.json({ error: "Invalid or missing personality." }, { status: 400 });
  }

  const moodContext = typeof mood === "string" && mood.length > 0 ? `The user is feeling ${mood}.` : "";

  const historyItems: AiConversationItem[] = Array.isArray(conversationHistory)
    ? (conversationHistory.filter(isConversationItem) as AiConversationItem[]).slice(-6)
    : [];

  const systemPrompt = PERSONALITY_SYSTEM_PROMPTS[personality as keyof typeof PERSONALITY_SYSTEM_PROMPTS];
  const historyText = historyItems
    .map((entry) => {
      if (entry.role === "assistant") {
        return `AI: ${entry.content}`;
      }
      if (entry.role === "user") {
        return `User: ${entry.content}`;
      }
      return `System: ${entry.content}`;
    })
    .join("\n\n");

  const prompt = `${systemPrompt}${moodContext ? `\n\n${moodContext}` : ""}${historyText ? `\n\n${historyText}` : ""}\n\nUser: ${message}\nAI:`;

  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("AI response timeout")), 15000)
    );
    const responseText = await Promise.race([
      generateAIResponse(prompt, personality),
      timeoutPromise,
    ]);
    return NextResponse.json({ response: responseText });
  } catch (error) {
    console.error("AI chat route error:", {
      message,
      personality,
      mood,
      promptPreview: prompt.slice(0, 400),
      error,
    });

    return NextResponse.json(
      { error: "AI generation failed. See server logs for details." },
      { status: 500 }
    );
  }
}
