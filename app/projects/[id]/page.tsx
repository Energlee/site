import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuth0Client } from "@/lib/auth0";
import { getDb } from "@/lib/db";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";
import { projects, projectUpdates } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import ProjectTabs from "@/components/dashboard/ProjectTabs";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) redirect("/login");

  const profile = await getProfileBySub(user.sub);
  if (!profile) redirect("/onboarding");

  const db = await getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, Number(id)));

  if (!project) redirect(dashboardPathForRole(profile.role));

  const updates = await db
    .select()
    .from(projectUpdates)
    .where(eq(projectUpdates.projectId, Number(id)));

  const developerProfile = project.developerSub
    ? await getProfileBySub(project.developerSub)
    : null;
  const organizationProfile = project.orgSub ? await getProfileBySub(project.orgSub) : null;
  const userLocationLabel = [profile.communityAddress, profile.communityZip]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="page-shell">
      <div className="glass-panel dashboard-panel">
        <div style={{ marginBottom: "1.5rem" }}>
          <Link className="button ghost" href={dashboardPathForRole(profile.role)}>
            ← Back to dashboard
          </Link>
        </div>
        <ProjectTabs
          project={project}
          updates={updates}
          role={profile.role as "developer" | "organization" | "community"}
          profileCoords={{
            lat: profile.communityLat ?? profile.orgLat ?? profile.devHqLat,
            lng: profile.communityLng ?? profile.orgLng ?? profile.devHqLng,
          }}
          userLocationLabel={userLocationLabel || null}
          developerProfile={
            developerProfile
              ? {
                  sub: developerProfile.auth0Sub,
                  displayName: developerProfile.displayName,
                }
              : null
          }
          organizationProfile={
            organizationProfile
              ? {
                  sub: organizationProfile.auth0Sub,
                  displayName: organizationProfile.displayName,
                  orgName: organizationProfile.orgName,
                }
              : null
          }
        />
      </div>
    </div>
  );
}
