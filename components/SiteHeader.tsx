import Link from "next/link";
import { getAuth0Client } from "@/lib/auth0";
import LoginButton from "@/components/LoginButton";
import DashboardUser from "@/components/dashboard/DashboardUser";

export default async function SiteHeader() {
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();
  const user = session?.user;

  return (
    <header className="site-header">
      <Link className="site-header-title" href="/">
        Energlee
      </Link>
      {user?.sub ? (
        <DashboardUser
          user={{ name: user.name, email: user.email, picture: user.picture }}
          returnTo="/login"
        />
      ) : (
        <LoginButton returnTo="/dashboard" />
      )}
    </header>
  );
}
