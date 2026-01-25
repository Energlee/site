import ProjectTabsClient from "./ProjectTabsClient";
import type { InferSelectModel } from "drizzle-orm";
import { projects, projectUpdates } from "@/lib/db/schema";

export type ProjectRow = InferSelectModel<typeof projects>;
export type UpdateRow = InferSelectModel<typeof projectUpdates>;
export type ProfileSummary = {
  sub: string;
  displayName?: string | null;
  orgName?: string | null;
};

export default function ProjectTabs({
  project,
  updates,
  role,
  viewerSub,
  profileCoords,
  userLocationLabel,
  developerProfile,
  organizationProfile,
}: {
  project: ProjectRow;
  updates: UpdateRow[];
  role: "developer" | "organization" | "community";
  viewerSub?: string | null;
  profileCoords?: { lat?: number | null; lng?: number | null };
  userLocationLabel?: string | null;
  developerProfile?: ProfileSummary | null;
  organizationProfile?: ProfileSummary | null;
}) {
  return (
    <ProjectTabsClient
      project={project}
      updates={updates}
      role={role}
      viewerSub={viewerSub}
      profileCoords={profileCoords}
      userLocationLabel={userLocationLabel}
      developerProfile={developerProfile}
      organizationProfile={organizationProfile}
    />
  );
}
