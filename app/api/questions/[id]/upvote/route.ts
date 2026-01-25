import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { questions } from "@/lib/db/schema";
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
  const [updated] = await db
    .update(questions)
    .set({ upvotes: sql`${questions.upvotes} + 1` })
    .where(eq(questions.id, Number(id)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ question: updated });
}
