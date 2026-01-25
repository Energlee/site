import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { pollVotes } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile } from "@/lib/authz";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const pollId = Number(id);
  const db = await getDb();
  const [vote] = await db
    .select()
    .from(pollVotes)
    .where(and(eq(pollVotes.pollId, pollId), eq(pollVotes.userSub, auth.user.sub)));
  return NextResponse.json({ vote: vote ?? null });
}
