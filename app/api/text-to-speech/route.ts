import { NextResponse } from "next/server";

const VOICE_ID = "pqHfZKP75CvOlQylNhV4";
const MODEL_ID = "eleven_turbo_v2";

export async function POST(request: Request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing ELEVENLABS_API_KEY." }, { status: 500 });
  }

  let payload: { text?: string };
  try {
    payload = (await request.json()) as { text?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const text = typeof payload.text === "string" ? payload.text.trim() : "";
  if (!text) {
    return NextResponse.json({ error: "Text is required." }, { status: 400 });
  }

  const url = new URL(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/stream`);
  url.searchParams.set("output_format", "mp3_44100_128");

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
    }),
  });

  if (!response.ok || !response.body) {
    const message = await response.text();
    return NextResponse.json(
      { error: message || "Unable to stream speech." },
      { status: response.status || 502 }
    );
  }

  return new Response(response.body, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "no-store",
    },
  });
}
