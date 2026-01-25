import Link from "next/link";
import { auth0 } from "@/lib/auth0";
import LoginButton from "@/components/LoginButton";
import DashboardUser from "@/components/dashboard/DashboardUser";
import Image from "next/image";
import Icon from "@/app/icon.png";

export default async function SiteHeader() {
  const session = await auth0.getSession();
  const user = session?.user;

  return (
    <header className="site-header">
      <span className="flex flex-row gap-x-2">
      <Image
        src={Icon}
        alt="Energlee Logo"
        width={40}
        height={40}
        className="site-header-logo"
      />
      <Link className="site-header-title" href="/">
        Energlee
      </Link>
      </span>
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
