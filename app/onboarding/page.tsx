import { redirect } from "next/navigation";
import { auth0 } from "@/lib/auth0";
import { getProfileBySub } from "@/lib/onboarding";
import { dashboardPathForRole } from "@/lib/routes";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";

export default async function OnboardingPage() {
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  const profile = await getProfileBySub(user.sub);

  if (profile) {
    redirect(dashboardPathForRole(profile.role));
  }

  return (
    <OnboardingFlow
      user={{
        name: user.name ?? "",
        email: user.email ?? "",
      }}
    />
  );
}
