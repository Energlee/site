import LogoutButton from "@/components/LogoutButton";

export default function DashboardHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="panel-header">
      <div>
        <p className="brand-kicker">Energlee Dashboard</p>
        <h1 className="brand-title">{title}</h1>
        {subtitle ? <p className="body-text subdued">{subtitle}</p> : null}
      </div>
      <LogoutButton returnTo="/login" />
    </header>
  );
}
