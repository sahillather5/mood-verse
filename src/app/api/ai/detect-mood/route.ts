import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const VALID_MOODS = [
  "happy",
  "birthday",
  "love",
  "friendship",
  "motivation",
  "sigma",
  "sad",
  "lonely",
  "heartbroken",
  "stressed",
  "angry",
  "confused",
  "achievement",
] as const;

type ValidMood = (typeof VALID_MOODS)[number];

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string" || text.trim().length < 3) {
      return NextResponse.json(
        { error: "Please write at least a few words." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI service not configured." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel(
      { model: "gemini-2.5-flash" },
      { apiVersion: "v1" }
    );

    const prompt = `Analyze the emotional state of this text and return ONLY a valid JSON object with no markdown, no explanation, no code blocks.

Text: "${text.trim()}"

Return exactly this JSON structure:
{"primaryMood": "<one of: happy|birthday|love|friendship|motivation|sigma|sad|lonely|heartbroken|stressed|angry|confused|achievement>","confidence": <number 0-100>,"breakdown": {"<moodId>": <percentage number>},"summary": "<one sentence describing what you detected>"}

Rules:
- primaryMood must be exactly one of the listed values
- breakdown should have 2-4 moods that add up to 100
- confidence is how certain you are about primaryMood
- summary is warm and empathetic, written directly to the person`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    // Strip any accidental markdown fences
    const cleaned = responseText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    // Validate primaryMood is one of our valid moods
    if (!VALID_MOODS.includes(parsed.primaryMood as ValidMood)) {
      parsed.primaryMood = "confused";
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("[detect-mood]", error);
    return NextResponse.json(
      {
        primaryMood: "confused",
        confidence: 50,
        breakdown: { confused: 100 },
        summary:
          "We had trouble reading that. Try again or choose a mood manually.",
      },
      { status: 200 }
    );
  }
}
