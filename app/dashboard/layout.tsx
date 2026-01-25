import { redirect } from "next/navigation";
import { getAuth0Client } from "@/lib/auth0";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  return (
    <div className="page-shell">
      <div className="glass-panel dashboard-panel">
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
