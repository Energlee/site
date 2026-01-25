import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { projects, projectStars } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { assertRole, requireProfile } from "@/lib/authz";

export async function GET() {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["organization"]);
  if (forbid) return forbid;

  const db = await getDb();
  const rows = await db
    .select({
      id: projects.id,
      name: projects.name,
      status: projects.status,
      type: projects.type,
      orgSub: projects.orgSub,
    })
    .from(projectStars)
    .leftJoin(projects, eq(projectStars.projectId, projects.id))
    .where(eq(projectStars.orgSub, auth.user.sub));

  const filtered = rows.filter((row) => row.id !== null);
  return NextResponse.json({ projects: filtered });
}
