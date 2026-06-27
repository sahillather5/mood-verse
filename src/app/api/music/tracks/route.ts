import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tag      = searchParams.get("tag") ?? "happy";
  const clientId = process.env.NEXT_PUBLIC_JAMENDO_CLIENT_ID;

  if (!clientId) {
    return NextResponse.json({ results: [] }, { status: 200 });
  }

  try {
    const url =
      `https://api.jamendo.com/v3.0/tracks/` +
      `?client_id=${clientId}` +
      `&format=json` +
      `&limit=10` +
      `&tags=${encodeURIComponent(tag)}` +
      `&include=musicinfo` +
      `&audioformat=mp32`;

    const res = await fetch(url, { next: { revalidate: 3600 } });
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ results: [] }, { status: 200 });
  }
}
