import { redirect } from "next/navigation";
import { auth0 } from "@/lib/auth0";
import LogoutButton from "@/components/LogoutButton";
import Profile from "@/components/Profile";

export default async function DashboardPage() {
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user) {
    redirect("/login");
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
            <h2 className="card-title">Next up</h2>
            <p className="body-text">
              We will surface local developer updates, community proposals, and
              organization announcements here soon.
            </p>
            <div className="pill-row">
              <span className="status-pill">Developer</span>
              <span className="status-pill">Community</span>
              <span className="status-pill">Org</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
