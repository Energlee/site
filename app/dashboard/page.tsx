import { redirect } from "next/navigation";
import { auth0 } from "@/lib/auth0";
import { getProfileBySub } from "@/lib/onboarding";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";
import CreateProjectForm from "@/components/dashboard/CreateProjectForm";
import CreatePollForm from "@/components/dashboard/CreatePollForm";
import ProjectMap from "@/components/dashboard/ProjectMap";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

type ProjectRow = InferSelectModel<typeof projects>;

export default async function DashboardPage() {
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  const profile = await getProfileBySub(user.sub);
  if (!profile) redirect("/onboarding");

  const db = await getDb();

  let userProjects: ProjectRow[] = [];
  if (profile.role === "developer") {
    userProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.developerSub, user.sub));
  } else if (profile.role === "organization") {
    try {
      userProjects = await db
        .select()
        .from(projects)
        .where(eq(projects.orgSub, user.sub));
    } catch {
      userProjects = [];
    }
  } else {
    userProjects = await db.select().from(projects);
  }


  const firstName = user.name?.split(" ")[0] ?? "there";

  return (
    <div className="page-shell">
      <div className="glass-panel dashboard-panel">
        <DashboardHeader
          title={`Welcome back, ${firstName}.`}
          subtitle="Select a project to view details, discussions, and updates."
        />

        <div className="dashboard-grid">
          <div className="info-card">
            <h2 className="card-title">Projects</h2>
            <ul className="review-list">
              {userProjects.map((p) => (
                <li key={p.id} style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>
                    <strong>{p.name}</strong> · {p.status} · {p.type ?? "n/a"}
                  </span>
                  <Link className="button ghost" href={`/projects/${p.id}`}>
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {profile.role === "developer" ? (
            <div className="info-card">
              <h2 className="card-title">Create project</h2>
              <CreateProjectForm />
            </div>
          ) : null}

          {profile.role === "organization" ? (
            <div className="info-card">
              <h2 className="card-title">Org poll</h2>
              <CreatePollForm orgSub={user.sub} defaultScope="org" />
            </div>
          ) : null}

          {profile.role === "community" ? (
            <ProjectMap
              projects={userProjects}
              centerLat={profile.communityLat}
              centerLng={profile.communityLng}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
