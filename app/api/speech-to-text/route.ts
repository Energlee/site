import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing ELEVENLABS_API_KEY." }, { status: 500 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const modelId = formData.get("model_id");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Audio file is required." }, { status: 400 });
  }

  const outgoing = new FormData();
  outgoing.set("file", file);
  outgoing.set("model_id", typeof modelId === "string" && modelId ? modelId : "scribe_v1");

  const languageCode = formData.get("language_code");
  if (typeof languageCode === "string" && languageCode.trim()) {
    outgoing.set("language_code", languageCode.trim());
  }

  const response = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
    },
    body: outgoing,
  });

  if (!response.ok) {
    const message = await response.text();
    return NextResponse.json(
      { error: message || "Speech-to-text request failed." },
      { status: response.status }
    );
  }

  const data = (await response.json()) as {
    text?: string;
    transcripts?: Array<{ text?: string | null }>;
  };

  let text = "";
  if (Array.isArray(data.transcripts) && data.transcripts.length > 0) {
    text = data.transcripts
      .map((entry) => (typeof entry?.text === "string" ? entry.text : ""))
      .filter(Boolean)
      .join("\n");
  } else if (typeof data.text === "string") {
    text = data.text;
  }

  return NextResponse.json({ text });
}
