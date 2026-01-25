import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { profiles, projectStars } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { assertRole, requireProfile } from "@/lib/authz";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = await getDb();
  const rows = await db
    .select({
      orgSub: projectStars.orgSub,
      displayName: profiles.displayName,
      orgName: profiles.orgName,
    })
    .from(projectStars)
    .leftJoin(profiles, eq(projectStars.orgSub, profiles.auth0Sub))
    .where(eq(projectStars.projectId, Number(id)));
  return NextResponse.json({ orgs: rows });
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["organization"]);
  if (forbid) return forbid;

  const db = await getDb();
  const existing = await db
    .select({ id: projectStars.id })
    .from(projectStars)
    .where(
      and(
        eq(projectStars.projectId, Number(id)),
        eq(projectStars.orgSub, auth.user.sub)
      )
    );
  if (existing.length === 0) {
    await db.insert(projectStars).values({
      projectId: Number(id),
      orgSub: auth.user.sub,
    });
  }
  return NextResponse.json({ starred: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["organization"]);
  if (forbid) return forbid;

  const db = await getDb();
  await db
    .delete(projectStars)
    .where(
      and(
        eq(projectStars.projectId, Number(id)),
        eq(projectStars.orgSub, auth.user.sub)
      )
    );
  return NextResponse.json({ starred: false });
}
