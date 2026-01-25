import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { pollVotes, polls } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile, assertRole } from "@/lib/authz";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["organization", "community"]);
  if (forbid) return forbid;
  const pollId = Number(id);
  const body = (await request.json()) as Record<string, unknown>;

  const rawOptionId = typeof body.optionId === "string" ? body.optionId : "";
  const rawFreeformText =
    typeof body.freeformText === "string" ? body.freeformText : "";
  const optionId = rawOptionId.trim() || null;
  const freeformText = rawFreeformText.trim().slice(0, 50) || null;

  if (!optionId && !freeformText) {
    return NextResponse.json({ error: "missing_vote" }, { status: 400 });
  }

  const db = await getDb();
  const [poll] = await db.select().from(polls).where(eq(polls.id, pollId));
  if (!poll || poll.active === false) {
    return NextResponse.json({ error: "poll_closed" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(pollVotes)
    .where(and(eq(pollVotes.pollId, pollId), eq(pollVotes.userSub, auth.user.sub)));

  if (existing) {
    return NextResponse.json({ error: "already_voted" }, { status: 409 });
  }

  const [vote] = await db
    .insert(pollVotes)
    .values({
      pollId,
      userSub: auth.user.sub,
      optionId,
      freeformText,
    })
    .returning();
  return NextResponse.json({ vote });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["organization", "community"]);
  if (forbid) return forbid;
  const pollId = Number(id);

  const db = await getDb();
  const [poll] = await db.select().from(polls).where(eq(polls.id, pollId));
  if (!poll || poll.active === false) {
    return NextResponse.json({ error: "poll_closed" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(pollVotes)
    .where(and(eq(pollVotes.pollId, pollId), eq(pollVotes.userSub, auth.user.sub)));
  if (!existing) {
    return NextResponse.json({ error: "no_vote" }, { status: 404 });
  }

  await db
    .delete(pollVotes)
    .where(and(eq(pollVotes.pollId, pollId), eq(pollVotes.userSub, auth.user.sub)));
  return NextResponse.json({ removed: true });
}
