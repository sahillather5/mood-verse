import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { recipientName, senderName, awardName, awardDescription } =
      await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ citation: null }, { status: 200 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel(
      { model: "gemini-2.5-flash" },
      { apiVersion: "v1beta" }
    );

    const prompt = `Write a short, personalized award citation for ${recipientName} receiving the "${awardName}" from ${senderName}.
The award is: "${awardDescription}"

Rules:
- Maximum 2 sentences
- Warm, celebratory tone
- Reference the recipient by name
- Make it feel like an official but heartfelt citation
- No hashtags, no emojis
- Return ONLY the citation text, nothing else`;

    const result = await model.generateContent(prompt);
    const citation = result.response.text().trim();

    return NextResponse.json({ citation });
  } catch (error) {
    console.error("[generate-citation]", error);
    return NextResponse.json({ citation: null }, { status: 200 });
  }
}
