import { redirect } from "next/navigation";
import { auth0 } from "@/lib/auth0";
import { getDb } from "@/lib/db";
import { getProfileBySub } from "@/lib/onboarding";
import { projects, projectUpdates } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import ProjectTabs from "@/components/dashboard/ProjectTabs";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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

  if (!project) redirect("/dashboard");

  const updates = await db
    .select()
    .from(projectUpdates)
    .where(eq(projectUpdates.projectId, Number(id)));

  return (
    <div className="page-shell">
      <div className="glass-panel dashboard-panel">
        <ProjectTabs
          project={project}
          updates={updates}
          role={profile.role as "developer" | "organization" | "community"}
          profileCoords={{
            lat: profile.communityLat ?? profile.orgLat ?? profile.devHqLat,
            lng: profile.communityLng ?? profile.orgLng ?? profile.devHqLng,
          }}
        />
      </div>
    </div>
  );
}
