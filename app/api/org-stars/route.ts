import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { profiles, projects, projectStars } from "@/lib/db/schema";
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
      developerDisplayName: profiles.displayName,
      developerCompany: profiles.devCompanyName,
    })
    .from(projectStars)
    .leftJoin(projects, eq(projectStars.projectId, projects.id))
    .leftJoin(profiles, eq(projects.developerSub, profiles.auth0Sub))
    .where(eq(projectStars.orgSub, auth.user.sub));

  const filtered = rows
    .filter((row) => row.id !== null)
    .map((row) => ({
      id: row.id,
      name: row.name,
      status: row.status,
      type: row.type,
      orgSub: row.orgSub,
      developerName: row.developerCompany || row.developerDisplayName || null,
    }));
  return NextResponse.json({ projects: filtered });
}
