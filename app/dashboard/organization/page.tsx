import { redirect } from "next/navigation";
import { getAuth0Client } from "@/lib/auth0";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";
import OrganizationDashboardClient from "@/components/dashboard/OrganizationDashboardClient";

export default async function OrganizationDashboardPage() {
  const auth0 = await getAuth0Client();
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

  return (
    <OrganizationDashboardClient
      orgName={profile.orgName ?? profile.displayName ?? "Organization"}
      summary={profile.summary}
      contact={profile.contact ?? profile.email ?? ""}
    />
  );
}
