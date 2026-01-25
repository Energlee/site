import { redirect } from "next/navigation";
import { auth0 } from "@/lib/auth0";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    redirect("/login");
  }

  return (
    <div className="page-shell">
      <div className="glass-panel dashboard-panel">
        <DashboardHeader
          user={{ name: user.name, email: user.email, picture: user.picture }}
        />
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
