import Link from "next/link";
import { getProfileBySub } from "@/lib/onboarding";
import { getDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import BackButton from "@/components/BackButton";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ sub: string }>;
}) {
  const { sub } = await params;
  const decodedSub = decodeURIComponent(sub);
  const profile = await getProfileBySub(decodedSub);
  if (!profile) {
    return (
      <div className="page-shell">
        <div className="glass-panel dashboard-panel">
          <p className="helper-text">Profile not found.</p>
        </div>
      </div>
    );
  }

  const db = await getDb();
  const rows =
    profile.role === "developer"
      ? await db.select().from(projects).where(eq(projects.developerSub, decodedSub))
      : profile.role === "organization"
      ? await db.select().from(projects).where(eq(projects.orgSub, decodedSub))
      : [];
  const sorted = rows.sort((a, b) => {
    const aCompleted = a.status === "completed";
    const bCompleted = b.status === "completed";
    if (aCompleted !== bCompleted) return Number(aCompleted) - Number(bCompleted);
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="page-shell">
      <div className="glass-panel dashboard-panel">
        <div style={{ marginBottom: "1.5rem" }}>
          <BackButton label="← Back to previous page" />
        </div>
        <div className="profile-page">
          <div className="profile-hero">
            <div className="profile-avatar">{profile.displayName?.[0] ?? "E"}</div>
            <div className="profile-hero-content">
              <h1 className="brand-title">{profile.displayName ?? "Energlee Member"}</h1>
              <p className="helper-text">{profile.role} profile</p>
            </div>
          </div>
          <div className="profile-details-card">
            <div className="profile-details-content">
              <div className="profile-details-field">
                <span className="profile-details-label">Summary</span>
                <p>{profile.summary || "No summary yet."}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">Contact</span>
                <p>{profile.contact || profile.email || "No contact provided."}</p>
              </div>
            </div>
          </div>
          <div className="profile-projects">
            <h2 className="card-title">Projects</h2>
            <ul className="review-list">
              {sorted.map((project) => (
                <li key={project.id} className="profile-project-row">
                  <div>
                    <strong>{project.name}</strong>
                    <p className="helper-text">
                      {project.status === "completed" ? "Completed" : "Active"} ·{" "}
                      {project.type ?? "n/a"}
                    </p>
                  </div>
                  <Link className="button ghost" href={`/projects/${project.id}`}>
                    Open
                  </Link>
                </li>
              ))}
            </ul>
            {sorted.length === 0 ? (
              <p className="helper-text">No projects yet.</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
