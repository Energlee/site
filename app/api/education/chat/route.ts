import { OpenRouter } from "@openrouter/sdk";
import { requireProfile } from "@/lib/authz";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const MODEL_ID = "xiaomi/mimo-v2-flash:free";

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  if (auth.profile.role !== "community") {
    return new Response(JSON.stringify({ error: "Community access only." }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const body = (await request.json()) as { messages?: ChatMessage[] };
  const incomingMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages: ChatMessage[] = incomingMessages.filter(
    (message) =>
      (message.role === "user" || message.role === "assistant") &&
      typeof message.content === "string" &&
      message.content.trim().length > 0
  );

  if (messages.length === 0) {
    return new Response(JSON.stringify({ error: "Messages are required." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const interests =
    typeof auth.profile.communityInterestsJson === "string"
      ? (() => {
          try {
            const parsed = JSON.parse(auth.profile.communityInterestsJson);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        })()
      : [];

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Missing OPENROUTER_API_KEY." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const openRouter = new OpenRouter({ apiKey });
  const systemPrompt = [
    "You are an Energlee education assistant.",
    "Answer questions about energy, sustainability, local policies, incentives, and EVs.",
    "Keep responses concise, helpful, and grounded in practical actions.",
    "If you are unsure, say so and suggest where to verify.",
    "Do not use markdown or other formatting.",
    "",
    "Community interests:",
    JSON.stringify(interests),
  ].join("\n");

  const result = await openRouter.chat.send({
    model: MODEL_ID,
    reasoning: { effort: "none" },
    messages: [{ role: "system", content: systemPrompt }, ...messages],
    stream: true,
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of result) {
          const rawContent = chunk?.choices?.[0]?.delta?.content as unknown;
          const text = (() => {
            if (typeof rawContent === "string") return rawContent;
            if (!Array.isArray(rawContent)) return "";
            return (rawContent as Array<string | { text?: string }>)
              .map((part) => (typeof part === "string" ? part : part.text ?? ""))
              .join("");
          })();

          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (error) {
        controller.error(error);
        return;
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
