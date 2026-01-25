import Link from "next/link";
import { redirect } from "next/navigation";
import type { InferSelectModel } from "drizzle-orm";
import { eq } from "drizzle-orm";
import { auth0 } from "@/lib/auth0";
import { getDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";
import CreatePollForm from "@/components/dashboard/CreatePollForm";
import OrgPollModal from "@/components/dashboard/OrgPollModal";

type ProjectRow = InferSelectModel<typeof projects>;

export default async function OrganizationDashboardPage() {
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  const profile = await getProfileBySub(user.sub);
  if (!profile) redirect("/onboarding");

  if (profile.role !== "organization") {
    redirect(dashboardPathForRole(profile.role));
  }

  const db = await getDb();
  let userProjects: ProjectRow[] = [];

  try {
    userProjects = await db.select().from(projects);
  } catch {
    userProjects = [];
  }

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
          {userProjects.length === 0 ? (
            <p className="helper-text">No projects available yet.</p>
          ) : null}
        </div>

        <div className="info-card">
          <h2 className="card-title">Org poll</h2>
          <OrgPollModal orgSub={user.sub} />
        </div>
      </div>
    </>
  );
}
