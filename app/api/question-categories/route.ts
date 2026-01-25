import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { questionCategories } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { assertRole, requireProfile } from "@/lib/authz";

export async function GET(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const projectId = Number(searchParams.get("projectId"));
  if (!projectId) {
    return NextResponse.json({ error: "projectId required" }, { status: 400 });
  }

  const db = await getDb();
  const rows = await db
    .select()
    .from(questionCategories)
    .where(eq(questionCategories.projectId, projectId));
  return NextResponse.json({ categories: rows });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["developer"]);
  if (forbid) return forbid;

  const body = (await request.json()) as Record<string, unknown>;
  const projectId = Number(body.projectId);
  const name = (body.name as string) ?? "";
  if (!projectId || !name.trim()) {
    return NextResponse.json({ error: "projectId and name required" }, { status: 400 });
  }

  const db = await getDb();
  const [created] = await db
    .insert(questionCategories)
    .values({
      projectId,
      name: name.trim(),
      createdBySub: auth.user.sub,
    })
    .returning();
  return NextResponse.json({ category: created });
}
