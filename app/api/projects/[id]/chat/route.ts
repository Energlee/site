import { NextResponse } from "next/server";
import { OpenRouter } from "@openrouter/sdk";
import { eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { requireProfile } from "@/lib/authz";
import { answers, profiles, projectUpdates, projects, questions } from "@/lib/db/schema";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const projectId = Number(id);
  if (!projectId) {
    return NextResponse.json({ error: "Invalid project id." }, { status: 400 });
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
    return NextResponse.json({ error: "Messages are required." }, { status: 400 });
  }

  const db = await getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId));

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const updates = await db
    .select()
    .from(projectUpdates)
    .where(eq(projectUpdates.projectId, projectId));

  const [developerProfile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.auth0Sub, project.developerSub));

  const organizationProfile = project.orgSub
    ? await db
        .select()
        .from(profiles)
        .where(eq(profiles.auth0Sub, project.orgSub))
        .then((rows) => rows[0])
    : null;

  const questionRows = await db
    .select({
      id: questions.id,
      category: questions.category,
      question: questions.question,
    })
    .from(questions)
    .where(eq(questions.projectId, projectId));

  const answerRows =
    questionRows.length > 0
      ? await db
          .select({ questionId: answers.questionId, body: answers.body })
          .from(answers)
          .where(inArray(answers.questionId, questionRows.map((row) => row.id)))
      : [];

  const answersByQuestion = new Map<number, string[]>();
  for (const answer of answerRows) {
    const existing = answersByQuestion.get(answer.questionId) ?? [];
    existing.push(answer.body);
    answersByQuestion.set(answer.questionId, existing);
  }

  const contextPayload = {
    project: {
      id: project.id,
      name: project.name,
      status: project.status,
      type: project.type,
      capacityMw: project.capacityMw,
      homesPowered: project.homesPowered,
      summary: project.summary,
      description: project.description,
      serviceArea: {
        zip: project.serviceZip,
        lat: project.serviceLat,
        lng: project.serviceLng,
        radiusKm: project.serviceRadiusKm,
      },
      timeline: {
        start: project.startPeriod,
        end: project.endPeriod,
      },
    },
    developer: developerProfile
      ? {
          displayName: developerProfile.displayName,
          company: developerProfile.devCompanyName,
          website: developerProfile.devCompanyUrl,
          description: developerProfile.devDescription,
          hq: developerProfile.devHqAddress,
        }
      : null,
    organization: organizationProfile
      ? {
          displayName: organizationProfile.displayName,
          name: organizationProfile.orgName,
          scale: organizationProfile.orgScale,
          address: organizationProfile.orgAddress,
          description: organizationProfile.orgDescription,
        }
      : null,
    updates: updates.map((update) => ({
      kind: update.kind,
      title: update.title,
      body: update.body,
      eventDate: update.eventDate,
      createdAt: update.createdAt,
    })),
    questions: questionRows.map((question) => ({
      category: question.category,
      question: question.question,
      answers: answersByQuestion.get(question.id) ?? [],
    })),
  };

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing OPENROUTER_API_KEY." }, { status: 500 });
  }

  const openRouter = new OpenRouter({ apiKey });
  const systemPrompt = [
    "You are a helpful Energlee project assistant.",
    "Answer only using the provided project context. If the answer is not in the context, say you do not have that information.",
    "Be concise and friendly. Ask a brief follow-up question when it would help clarify.",
    "Do not make up information or project details.",
    "Do not use markdown or other formatting.",
    "",
    "Project context:",
    JSON.stringify(contextPayload),
  ].join("\n");

  const result = await openRouter.chat.send({
    model: "xiaomi/mimo-v2-flash:free",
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
