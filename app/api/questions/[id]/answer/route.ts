import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { answers, questionSummaries, questions } from "@/lib/db/schema";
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
  const [question] = await db
    .select({ projectId: questions.projectId })
    .from(questions)
    .where(eq(questions.id, Number(id)));
  if (question?.projectId) {
    await db
      .delete(questionSummaries)
      .where(eq(questionSummaries.projectId, question.projectId));
  }
  return NextResponse.json({ answer });
}
