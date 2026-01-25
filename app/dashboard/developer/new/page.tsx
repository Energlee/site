import { redirect } from "next/navigation";
import { getAuth0Client } from "@/lib/auth0";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";
import CreateProjectForm from "@/components/dashboard/CreateProjectForm";

export default async function NewProjectPage() {
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  const profile = await getProfileBySub(user.sub);
  if (!profile) redirect("/onboarding");

  if (profile.role !== "developer") {
    redirect(dashboardPathForRole(profile.role));
  }

  return (
    <div className="dashboard-intro">
      <h1 className="brand-title">Create a new project</h1>
      <p className="body-text subdued">
        Add project details, location, and timeline. We’ll send you back to the
        dashboard when it’s saved.
      </p>
      <div style={{ marginTop: "2rem" }}>
        <CreateProjectForm returnTo="/dashboard/developer" />
      </div>
    </div>
  );
}
