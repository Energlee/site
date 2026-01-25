import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { pollVotes } from "@/lib/db/schema";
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

  const insert = {
    pollId,
    userSub: auth.user.sub,
    optionId: (body.optionId as string) || null,
    freeformText: (body.freeformText as string) || null,
  };

  const db = await getDb();
  await db
    .delete(pollVotes)
    .where(and(eq(pollVotes.pollId, pollId), eq(pollVotes.userSub, auth.user.sub)));
  const [vote] = await db.insert(pollVotes).values(insert).returning();
  return NextResponse.json({ vote });
}
