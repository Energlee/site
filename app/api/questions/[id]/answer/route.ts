import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { answers } from "@/lib/db/schema";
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
    .from(answers)
    .where(eq(answers.questionId, Number(id)));
  return NextResponse.json({ answers: rows });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["developer", "organization"]);
  if (forbid) return forbid;

  const body = (await request.json()) as Record<string, unknown>;
  const insert = {
    questionId: Number(id),
    body: (body.body as string) ?? "",
    createdBySub: auth.user.sub,
  };

  const db = await getDb();
  const [answer] = await db.insert(answers).values(insert).returning();
  return NextResponse.json({ answer });
}
