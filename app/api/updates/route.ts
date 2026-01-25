import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { projectUpdates } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile, assertRole } from "@/lib/authz";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");
  const db = await getDb();
  const rows = projectId
    ? await db
        .select()
        .from(projectUpdates)
        .where(eq(projectUpdates.projectId, Number(projectId)))
    : await db.select().from(projectUpdates);
  return NextResponse.json({ updates: rows });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["developer"]);
  if (forbid) return forbid;

  const body = (await request.json()) as Record<string, unknown>;
  const insert = {
    projectId: Number(body.projectId),
    kind: (body.kind as string) ?? "progress",
    title: (body.title as string) ?? "",
    body: (body.body as string) || null,
    eventDate: (body.eventDate as string) || null,
  };

  const db = await getDb();
  const [created] = await db.insert(projectUpdates).values(insert).returning();
  return NextResponse.json({ update: created });
}
