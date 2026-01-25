import Link from "next/link";
import { redirect } from "next/navigation";
import type { InferSelectModel } from "drizzle-orm";
import { eq } from "drizzle-orm";
import { auth0 } from "@/lib/auth0";
import { getDb } from "@/lib/db";
import { profiles, projects } from "@/lib/db/schema";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";
import ProjectMap from "@/components/dashboard/ProjectMap";

type ProjectRow = InferSelectModel<typeof projects>;
type MemberProjectRow = ProjectRow & { developerName?: string | null };

export default async function MemberDashboardPage() {
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  const profile = await getProfileBySub(user.sub);
  if (!profile) redirect("/onboarding");

  if (profile.role !== "community") {
    redirect(dashboardPathForRole(profile.role));
  }

  const db = await getDb();
  const rows = await db
    .select({
      id: projects.id,
      slug: projects.slug,
      name: projects.name,
      developerSub: projects.developerSub,
      orgSub: projects.orgSub,
      status: projects.status,
      type: projects.type,
      capacityMw: projects.capacityMw,
      homesPowered: projects.homesPowered,
      summary: projects.summary,
      description: projects.description,
      serviceZip: projects.serviceZip,
      serviceLat: projects.serviceLat,
      serviceLng: projects.serviceLng,
      serviceRadiusKm: projects.serviceRadiusKm,
      startPeriod: projects.startPeriod,
      endPeriod: projects.endPeriod,
      createdAt: projects.createdAt,
      updatedAt: projects.updatedAt,
      developerDisplayName: profiles.displayName,
      developerCompany: profiles.devCompanyName,
    })
    .from(projects)
    .leftJoin(profiles, eq(projects.developerSub, profiles.auth0Sub));
  const userProjects: MemberProjectRow[] = rows.map((row) => ({
    ...row,
    developerName: row.developerCompany || row.developerDisplayName || null,
  }));

  const firstName = user.name?.split(" ")[0] ?? "there";

  return (
    <>
      <div className="dashboard-intro">
        <h1 className="brand-title">Welcome back, {firstName}.</h1>
        <p className="body-text subdued">
          Select a project to view details, discussions, and updates.
        </p>
      </div>

      <div className="dashboard-grid">
        <div className="info-card">
          <h2 className="card-title">Projects</h2>
          <ul className="review-list">
            {userProjects.length === 0 ? (
              <li>No projects found.</li>
            ) : (
              userProjects.map((p) => (
                <li
                  key={p.id}
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <div>
                    <strong>{p.name}</strong>
                    <p className="helper-text" style={{ margin: "0.25rem 0 0" }}>
                      {p.status === "completed" ? "Completed" : "Active"} ·{" "}
                      {p.type ?? "n/a"}
                    </p>
                    {p.developerName ? (
                      <p className="helper-text" style={{ margin: "0.25rem 0 0" }}>
                        Developer: {p.developerName}
                      </p>
                    ) : null}
                  </div>
                  <Link className="button ghost" href={`/projects/${p.id}`}>
                    Open
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>

        <ProjectMap
          projects={userProjects}
          centerLat={profile.communityLat}
          centerLng={profile.communityLng}
          userLocation={{
            lat: profile.communityLat,
            lng: profile.communityLng,
            label: [profile.communityAddress, profile.communityZip]
              .filter(Boolean)
              .join(", "),
          }}
        />
      </div>
    </>
  );
}
