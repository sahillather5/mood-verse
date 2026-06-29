import { NextResponse } from "next/server";
import { generateCapsuleContent } from "@/lib/ai/capsuleGenerator";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { senderName, recipientName, recipientNickname, occasion, message, insideJoke, mood } = body;

    if (!senderName || !recipientName || !occasion || !mood) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const content = await generateCapsuleContent({
      senderName,
      recipientName,
      recipientNickname,
      occasion,
      message,
      insideJoke,
      mood,
    });

    return NextResponse.json({ content });
  } catch (error) {
    console.error("[capsule/generate]", error);
    return NextResponse.json(
      { error: "Generation failed" },
      { status: 500 }
    );
  }
}
