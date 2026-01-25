export type DashboardRole = "community" | "organization" | "developer";

export function dashboardPathForRole(role: string) {
  switch (role) {
    case "community":
      return "/dashboard/member";
    case "organization":
      return "/dashboard/organization";
    case "developer":
      return "/dashboard/developer";
    default:
      return "/dashboard";
  }
}
