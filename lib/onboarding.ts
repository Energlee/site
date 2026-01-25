import { eq } from "drizzle-orm";
import { profiles } from "@/lib/db/schema";
import { getDb } from "@/lib/db";

export type OnboardingRole = "community" | "organization" | "developer";

export type ProfilePayload = {
  auth0Sub: string;
  role: OnboardingRole;
  email?: string | null;
  displayName?: string | null;
  orgName?: string | null;
  orgScale?: string | null;
  orgAddress?: string | null;
  orgZip?: string | null;
  orgLat?: number | null;
  orgLng?: number | null;
  orgDescription?: string | null;
  communityAddress?: string | null;
  communityZip?: string | null;
  communityLat?: number | null;
  communityLng?: number | null;
  communityInterestsJson?: string | null;
  communityActionPlanJson?: string | null;
  communityActionPlanUpdatedAt?: Date | null;
  devCompanyName?: string | null;
  devCompanyUrl?: string | null;
  devDescription?: string | null;
  devHqAddress?: string | null;
  devHqZip?: string | null;
  devHqLat?: number | null;
  devHqLng?: number | null;
};

export async function getProfileBySub(sub: string) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(profiles)
    .where(eq(profiles.auth0Sub, sub))
    .limit(1);

  return rows[0] ?? null;
}

export async function upsertProfile(payload: ProfilePayload) {
  const db = await getDb();
  const now = new Date();

  await db
    .insert(profiles)
    .values({
      ...payload,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: profiles.auth0Sub,
      set: {
        ...payload,
        updatedAt: now,
      },
    });
}
