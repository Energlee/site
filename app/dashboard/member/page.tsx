import Link from "next/link";
import { redirect } from "next/navigation";
import type { InferSelectModel } from "drizzle-orm";
import { getAuth0Client } from "@/lib/auth0";
import { getDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";
import ProjectMap from "@/components/dashboard/ProjectMap";

type ProjectRow = InferSelectModel<typeof projects>;

export default async function MemberDashboardPage() {
  const auth0 = await getAuth0Client();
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
  const userProjects: ProjectRow[] = await db.select().from(projects);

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
              <li key={p.id} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  <strong>{p.name}</strong> · {p.status} · {p.type ?? "n/a"}
                </span>
                <Link className="button ghost" href={`/projects/${p.id}`}>
                  Open
                </Link>
              </li>
            )))}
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
