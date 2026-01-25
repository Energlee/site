import { redirect } from "next/navigation";
import { auth0 } from "@/lib/auth0";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";

export default async function DashboardPage() {
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  const profile = await getProfileBySub(user.sub);
  if (!profile) redirect("/onboarding");

  redirect(dashboardPathForRole(profile.role));
}
