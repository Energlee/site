import { NextResponse } from "next/server";
import { OpenRouter } from "@openrouter/sdk";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { projectResources, resourceSummaries } from "@/lib/db/schema";
import { requireProfile } from "@/lib/authz";

const MODEL_ID = "xiaomi/mimo-v2-flash:free";

const extractText = (rawContent: unknown) => {
  if (typeof rawContent === "string") return rawContent;
  if (!Array.isArray(rawContent)) return "";
  return (rawContent as Array<string | { text?: string }>)
    .map((part) => (typeof part === "string" ? part : part.text ?? ""))
    .join("");
};

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const projectId = Number(id);
  if (!projectId) {
    return NextResponse.json({ error: "Invalid project id." }, { status: 400 });
  }

  const db = await getDb();
  const [latestResource] = await db
    .select({
      latestCreatedAt: sql<number | null>`max(${projectResources.createdAt})`,
    })
    .from(projectResources)
    .where(eq(projectResources.projectId, projectId));

  if (!latestResource?.latestCreatedAt) {
    return NextResponse.json({ error: "No resources to summarize." }, { status: 400 });
  }

  const [cached] = await db
    .select()
    .from(resourceSummaries)
    .where(eq(resourceSummaries.projectId, projectId));

  if (cached && Number(cached.updatedAt) >= latestResource.latestCreatedAt) {
    return NextResponse.json({ summary: cached.summary, updatedAt: cached.updatedAt });
  }

  const rows = await db
    .select({
      title: projectResources.title,
      description: projectResources.description,
      category: projectResources.category,
      url: projectResources.url,
      resourceType: projectResources.resourceType,
    })
    .from(projectResources)
    .where(eq(projectResources.projectId, projectId));

  const resources = rows.filter((row) => row.resourceType !== "contact");
  if (resources.length === 0) {
    return NextResponse.json({ error: "No resources to summarize." }, { status: 400 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing OPENROUTER_API_KEY." }, { status: 500 });
  }

  const openRouter = new OpenRouter({ apiKey });
  const prompt = [
    "You are an Energlee project assistant.",
    "Summarize this project's info and resources list in 2-4 sentences.",
    "Focus on the most useful items and group related items together.",
    "Do not include contact information or URLs.",
    "Use plain text. Do not use markdown or bullet points.",
    "",
    "Resources:",
    JSON.stringify(
      resources.map((resource) => ({
        title: resource.title,
        category: resource.category,
        description: resource.description,
      }))
    ),
  ].join("\n");

  const result = await openRouter.chat.send({
    model: MODEL_ID,
    reasoning: { effort: "none" },
    messages: [{ role: "system", content: prompt }],
  });

  const text = extractText(result?.choices?.[0]?.message?.content).trim();
  if (!text) {
    return NextResponse.json({ error: "Unable to summarize resources." }, { status: 500 });
  }

  const now = Date.now();
  if (cached) {
    await db
      .delete(resourceSummaries)
      .where(eq(resourceSummaries.projectId, projectId));
  }

  const insert: typeof resourceSummaries.$inferInsert = {
    projectId,
    summary: text,
  };
  await db.insert(resourceSummaries).values(insert);

  return NextResponse.json({ summary: text, updatedAt: now });
}
