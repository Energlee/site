import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { orgStatements } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile, assertRole } from "@/lib/authz";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orgSub = searchParams.get("orgSub");
  const projectId = searchParams.get("projectId");

  const db = await getDb();
  let rows;
  if (orgSub) {
    rows = await db.select().from(orgStatements).where(eq(orgStatements.orgSub, orgSub));
  } else if (projectId) {
    rows = await db
      .select()
      .from(orgStatements)
      .where(eq(orgStatements.projectId, Number(projectId)));
  } else {
    rows = await db.select().from(orgStatements);
  }
  return NextResponse.json({ statements: rows });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["organization"]);
  if (forbid) return forbid;

  const body = (await request.json()) as Record<string, unknown>;
  const db = await getDb();
  const [statement] = await db
    .insert(orgStatements)
    .values({
      orgSub: auth.user.sub,
      projectId: typeof body.projectId === "number" ? body.projectId : undefined,
      title: (body.title as string) ?? "Statement",
      body: (body.body as string) ?? "",
    })
    .returning();
  return NextResponse.json({ statement });
}
