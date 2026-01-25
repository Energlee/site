import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { pollVotes } from "@/lib/db/schema";
import { getDb } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const pollId = Number(id);
  const db = await getDb();
  const rows = await db.select().from(pollVotes).where(eq(pollVotes.pollId, pollId));

  const counts: Record<string, number> = {};
  const freeformCounts: Record<string, number> = {};
  let freeformCount = 0;
  for (const row of rows) {
    if (row.optionId) {
      counts[row.optionId] = (counts[row.optionId] ?? 0) + 1;
    } else if (row.freeformText) {
      freeformCount += 1;
      freeformCounts[row.freeformText] = (freeformCounts[row.freeformText] ?? 0) + 1;
    }
  }

  return NextResponse.json({ counts, freeformCount, freeformCounts, total: rows.length });
}
