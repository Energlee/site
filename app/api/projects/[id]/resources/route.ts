import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { projectResources } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile, assertRole } from "@/lib/authz";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(projectResources)
    .where(eq(projectResources.projectId, Number(id)));
  return NextResponse.json({ resources: rows });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["developer"]);
  if (forbid) return forbid;

  const body = (await request.json()) as Record<string, unknown>;
  const db = await getDb();
  const [resource] = await db
    .insert(projectResources)
    .values({
      projectId: Number(id),
      title: (body.title as string) ?? "Resource",
      url: (body.url as string) ?? "",
      description: (body.description as string) || null,
    })
    .returning();
  return NextResponse.json({ resource });
}
