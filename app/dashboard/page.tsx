import { redirect } from "next/navigation";
import { auth0 } from "@/lib/auth0";
import { getProfileBySub } from "@/lib/onboarding";
import LogoutButton from "@/components/LogoutButton";
import Profile from "@/components/Profile";

export default async function DashboardPage() {
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  const profile = await getProfileBySub(user.sub);

  if (!profile) {
    redirect("/onboarding");
  }

  const firstName = user.name?.split(" ")[0] ?? "there";

  return (
    <div className="page-shell">
      <div className="glass-panel dashboard-panel">
        <header className="panel-header">
          <div>
            <p className="brand-kicker">Energlee Dashboard</p>
            <h1 className="brand-title">Welcome back, {firstName}.</h1>
            <p className="body-text subdued">
              You are signed in and ready to explore community-led sustainable
              energy projects.
            </p>
          </div>
          <LogoutButton returnTo="/login" />
        </header>
        <div className="dashboard-grid">
          <div className="info-card">
            <h2 className="card-title">Your profile</h2>
            <Profile />
          </div>
          <div className="info-card">
            <h2 className="card-title">Your onboarding details</h2>
            {profile.role === "organization" ? (
              <div className="detail-stack">
                <p className="detail-label">Organization</p>
                <p className="detail-value">{profile.orgName}</p>
                <p className="detail-muted">{profile.orgDescription}</p>
                <div className="pill-row">
                  <span className="status-pill">
                    {profile.orgScale || "Scale not set"}
                  </span>
                  <span className="status-pill">
                    {profile.orgZip || "ZIP"}
                  </span>
                </div>
              </div>
            ) : null}
            {profile.role === "community" ? (
              <div className="detail-stack">
                <p className="detail-label">Community location</p>
                <p className="detail-value">{profile.communityAddress}</p>
                <div className="pill-row">
                  <span className="status-pill">
                    {profile.communityZip || "ZIP"}
                  </span>
                </div>
              </div>
            ) : null}
            {profile.role === "developer" ? (
              <div className="detail-stack">
                <p className="detail-label">Developer company</p>
                <p className="detail-value">{profile.devCompanyName}</p>
                <p className="detail-muted">{profile.devDescription}</p>
                <div className="pill-row">
                  <span className="status-pill">
                    {profile.devCompanyUrl || "No URL yet"}
                  </span>
                  <span className="status-pill">
                    {profile.devHqZip || "HQ not set"}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
