import { NextResponse } from "next/server";
import { OpenRouter } from "@openrouter/sdk";
import { eq } from "drizzle-orm";
import { requireProfile } from "@/lib/authz";
import { getDb } from "@/lib/db";
import { profiles, projects } from "@/lib/db/schema";

type ActionPlan = {
  actions: Array<{
    title: string;
    description: string;
    type?: string;
    link?: string | null;
  }>;
};

const MODEL_ID = "xiaomi/mimo-v2-flash:free";

const buildContext = (
  projectRows: Array<{
    id: number;
    name: string;
    status: string;
    type: string | null;
    summary: string | null;
    serviceLat: number | null;
    serviceLng: number | null;
    serviceRadiusKm: number | null;
  }>,
  communityLat?: number | null,
  communityLng?: number | null
) => {
  const withDistance = projectRows.map((project) => {
    if (communityLat == null || communityLng == null) {
      return { project, distance: null };
    }
    if (project.serviceLat == null || project.serviceLng == null) {
      return { project, distance: null };
    }
    const toRad = (d: number) => (d * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(project.serviceLat - communityLat);
    const dLng = toRad(project.serviceLng - communityLng);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(communityLat)) *
        Math.cos(toRad(project.serviceLat)) *
        Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return { project, distance: R * c };
  });

  const filtered = withDistance.filter((entry) => {
    const radius = entry.project.serviceRadiusKm;
    if (radius == null || entry.distance == null) return true;
    return entry.distance <= radius;
  });

  const sorted = filtered.sort((a, b) => {
    if (a.distance == null && b.distance == null) return 0;
    if (a.distance == null) return 1;
    if (b.distance == null) return -1;
    return a.distance - b.distance;
  });

  return sorted.slice(0, 8).map((entry) => ({
    id: entry.project.id,
    name: entry.project.name,
    status: entry.project.status,
    type: entry.project.type,
    summary: entry.project.summary,
    distanceKm: entry.distance,
  }));
};

const parseJson = (text: string): ActionPlan | null => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1)) as ActionPlan;
    if (!parsed?.actions || !Array.isArray(parsed.actions)) return null;
    return { actions: parsed.actions };
  } catch {
    return null;
  }
};

export async function GET() {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  if (auth.profile.role !== "community") {
    return NextResponse.json({ error: "Community access only." }, { status: 403 });
  }

  const existing = auth.profile.communityActionPlanJson;
  const plan =
    typeof existing === "string"
      ? parseJson(existing) ?? null
      : null;
  return NextResponse.json({
    plan,
    updatedAt: auth.profile.communityActionPlanUpdatedAt
      ? Number(auth.profile.communityActionPlanUpdatedAt)
      : null,
  });
}

export async function POST() {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  if (auth.profile.role !== "community") {
    return NextResponse.json({ error: "Community access only." }, { status: 403 });
  }

  const db = await getDb();
  const projectRows = await db.select().from(projects);
  const projectsContext = buildContext(
    projectRows,
    auth.profile.communityLat,
    auth.profile.communityLng
  );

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
    return NextResponse.json({ error: "Missing OPENROUTER_API_KEY." }, { status: 500 });
  }

  const openRouter = new OpenRouter({ apiKey });
  const prompt = [
    "You are an Energlee community guide. Create a JSON action plan for a community member.",
    "Return ONLY valid JSON with this schema:",
    '{"actions":[{"title":"...","description":"...","type":"project|calculator|education|community|personal","link":"/path-or-null"}]}',
    "Requirements:",
    "- 5 actions total.",
    "- At least one action should reference a local project from the context with a link like /projects/{id}.",
    "- Include the solar feasibility calculator action with link /tools/solar-feasibility.",
    "- Include an education chat action with link /profile?tab=education.",
    "- Make actions specific to the provided interests and projects.",
    "",
    "Community interests:",
    JSON.stringify(interests),
    "",
    "Nearby or relevant projects:",
    JSON.stringify(projectsContext),
  ].join("\n");

  const result = await openRouter.chat.send({
    model: MODEL_ID,
    reasoning: { effort: "none" },
    messages: [{ role: "system", content: prompt }],
  });

  const rawContent = result?.choices?.[0]?.message?.content;
  const text = (() => {
    if (typeof rawContent === "string") return rawContent;
    if (!Array.isArray(rawContent)) return "";
    return (rawContent as Array<string | { text?: string }>)
      .map((part) => (typeof part === "string" ? part : part.text ?? ""))
      .join("");
  })();

  const fallbackActions: ActionPlan["actions"] = [
    {
      title: "Run the home solar feasibility check",
      description: "Estimate costs and savings based on your roof size and utility bill.",
      type: "calculator",
      link: "/tools/solar-feasibility",
    },
    {
      title: "Ask an energy education question",
      description: "Get answers about sustainability, policies, and rebates in your area.",
      type: "education",
      link: "/profile?tab=education",
    },
  ];

  if (projectsContext[0]) {
    fallbackActions.unshift({
      title: `Weigh in on ${projectsContext[0].name}`,
      description: "Review the project summary and share your questions or feedback.",
      type: "project",
      link: `/projects/${projectsContext[0].id}`,
    });
  }

  const plan =
    parseJson(text) ??
    ({
      actions: fallbackActions,
    } satisfies ActionPlan);

  const now = new Date();
  await db
    .update(profiles)
    .set({
      communityActionPlanJson: JSON.stringify(plan),
      communityActionPlanUpdatedAt: now,
    })
    .where(eq(profiles.auth0Sub, auth.user.sub));

  return NextResponse.json({ plan, updatedAt: now.getTime() });
}
