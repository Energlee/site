import ProjectTabsClient from "./ProjectTabsClient";
import type { InferSelectModel } from "drizzle-orm";
import { projects, projectUpdates } from "@/lib/db/schema";

export type ProjectRow = InferSelectModel<typeof projects>;
export type UpdateRow = InferSelectModel<typeof projectUpdates>;

export default function ProjectTabs({
  project,
  updates,
  role,
  profileCoords,
}: {
  project: ProjectRow;
  updates: UpdateRow[];
  role: "developer" | "organization" | "community";
  profileCoords?: { lat?: number | null; lng?: number | null };
}) {
  return (
    <ProjectTabsClient
      project={project}
      updates={updates}
      role={role}
      profileCoords={profileCoords}
    />
  );
}
