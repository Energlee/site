import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { questionCategories } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { assertRole, requireProfile } from "@/lib/authz";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["developer"]);
  if (forbid) return forbid;

  const { id } = await params;
  const db = await getDb();
  const [deleted] = await db
    .delete(questionCategories)
    .where(eq(questionCategories.id, Number(id)))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ category: deleted });
}
