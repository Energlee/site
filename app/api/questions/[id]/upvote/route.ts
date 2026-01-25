import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { questionUpvotes, questions } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireAuth } from "@/lib/authz";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireAuth();
  if ("error" in auth) return auth.error;

  const db = await getDb();
  const existing = await db
    .select()
    .from(questionUpvotes)
    .where(
      and(
        eq(questionUpvotes.questionId, Number(id)),
        eq(questionUpvotes.userSub, auth.user.sub)
      )
    );

  let updated;
  let upvoted = false;

  if (existing.length > 0) {
    await db
      .delete(questionUpvotes)
      .where(
        and(
          eq(questionUpvotes.questionId, Number(id)),
          eq(questionUpvotes.userSub, auth.user.sub)
        )
      );
    [updated] = await db
      .update(questions)
      .set({ upvotes: sql`max(${questions.upvotes} - 1, 0)` })
      .where(eq(questions.id, Number(id)))
      .returning();
  } else {
    await db.insert(questionUpvotes).values({
      questionId: Number(id),
      userSub: auth.user.sub,
    });
    [updated] = await db
      .update(questions)
      .set({ upvotes: sql`${questions.upvotes} + 1` })
      .where(eq(questions.id, Number(id)))
      .returning();
    upvoted = true;
  }

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ question: updated, upvoted });
}
