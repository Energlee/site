import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuth0Client } from "@/lib/auth0";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";
import { getDb } from "@/lib/db";
import { pollVotes, polls, projects, questions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import ProfileDetails from "@/components/dashboard/ProfileDetails";
import CommunityProfileTabs from "@/components/dashboard/CommunityProfileTabs";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();
  const user = session?.user;
  if (!user?.sub) redirect("/login");

  const profile = await getProfileBySub(user.sub);
  if (!profile) redirect("/onboarding");

  const db = await getDb();
  if (profile.role === "community") {
    const questionRows = await db
      .select({ projectId: questions.projectId })
      .from(questions)
      .where(eq(questions.createdBySub, user.sub));
    const pollRows = await db
      .select({ projectId: polls.projectId })
      .from(pollVotes)
      .leftJoin(polls, eq(pollVotes.pollId, polls.id))
      .where(eq(pollVotes.userSub, user.sub));

    const projectsContributed = new Set<number>();
    questionRows.forEach((row) => projectsContributed.add(row.projectId));
    pollRows.forEach((row) => {
      if (row.projectId !== null) projectsContributed.add(row.projectId);
    });

    const interests = (() => {
      if (typeof profile.communityInterestsJson !== "string") return [];
      try {
        const parsed = JSON.parse(profile.communityInterestsJson);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();
    const actionPlan = (() => {
      if (typeof profile.communityActionPlanJson !== "string") return null;
      try {
        const parsed = JSON.parse(profile.communityActionPlanJson) as {
          actions?: Array<{
            title: string;
            description: string;
            type?: string;
            link?: string;
          }>;
        };
        if (!parsed?.actions || !Array.isArray(parsed.actions)) return null;
        return { actions: parsed.actions };
      } catch {
        return null;
      }
    })();

    return (
      <div className="page-shell">
        <div className="glass-panel dashboard-panel">
          <div style={{ marginBottom: "1.5rem" }}>
            <Link className="button ghost" href={dashboardPathForRole(profile.role)}>
              ← Back to dashboard
            </Link>
          </div>
          <div className="profile-page">
            <div className="profile-hero">
              <div className="profile-avatar">{profile.displayName?.[0] ?? "E"}</div>
              <div className="profile-hero-content">
                <h1 className="brand-title">
                  {profile.displayName ?? "Energlee Member"}
                </h1>
                <p className="helper-text">{profile.role} profile</p>
              </div>
            </div>
            <CommunityProfileTabs
              name={profile.displayName ?? "Energlee Member"}
              summary={profile.summary}
              contact={profile.contact ?? profile.email ?? ""}
              interests={Array.isArray(interests) ? interests : []}
              initialActionPlan={actionPlan}
              actionPlanUpdatedAt={
                profile.communityActionPlanUpdatedAt
                  ? Number(profile.communityActionPlanUpdatedAt)
                  : null
              }
              impact={{
                projectsContributed: projectsContributed.size,
                questionsAsked: questionRows.length,
                pollsAnswered: pollRows.length,
              }}
              initialTab={params?.tab}
            />
          </div>
        </div>
      </div>
    );
  }

  const rows =
    profile.role === "developer"
      ? await db.select().from(projects).where(eq(projects.developerSub, user.sub))
      : profile.role === "organization"
      ? await db.select().from(projects).where(eq(projects.orgSub, user.sub))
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
          <Link className="button ghost" href={dashboardPathForRole(profile.role)}>
            ← Back to dashboard
          </Link>
        </div>
        <div className="profile-page">
          <div className="profile-hero">
            <div className="profile-avatar">{profile.displayName?.[0] ?? "E"}</div>
            <div className="profile-hero-content">
              <h1 className="brand-title">{profile.displayName ?? "Energlee Member"}</h1>
              <p className="helper-text">{profile.role} profile</p>
            </div>
          </div>
          <ProfileDetails
            name={profile.displayName ?? "Energlee Member"}
            summary={profile.summary}
            contact={profile.contact ?? profile.email ?? ""}
            canEdit
          />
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
