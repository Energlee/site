// import Image from "next/image";
import { redirect } from "next/navigation";
import { getAuth0Client } from "@/lib/auth0";
import LoginButton from "@/components/LoginButton";

export default async function LoginPage() {
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="page-shell">
      <div className="glass-panel">
        <div className="brand-row">
          {/* <Image
            src="https://cdn.auth0.com/quantum-assets/dist/latest/logos/auth0/auth0-badge-onlight.png"
            alt="Auth0"
            className="brand-logo"
            width={64}
            height={64}
            priority
          /> */}
          <div>
            <p className="brand-kicker">Energlee</p>
            <h1 className="brand-title">Community meets clean energy</h1>
          </div>
        </div>
        <p className="body-text">
          Sign in to connect with sustainable energy developers and your local
          community. Choose your role once you are inside.
        </p>
        <div className="flex flex-col items-start gap-4">
          <LoginButton returnTo="/dashboard" />
          <span className="helper-text">Secured by Auth0</span>
        </div>
        <div className="panel-footer">
          <span className="status-pill">Fast, secure, and privacy-first</span>
        </div>
      </div>
    </div>
  );
}
