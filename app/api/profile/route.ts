import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { profiles } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile } from "@/lib/authz";

export async function GET() {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  return NextResponse.json({ profile: auth.profile });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const body = (await request.json()) as Record<string, unknown>;

  const db = await getDb();
  const [updated] = await db
    .update(profiles)
    .set({
      displayName: (body.displayName as string) ?? auth.profile.displayName,
      summary: (body.summary as string) ?? auth.profile.summary,
      contact: (body.contact as string) ?? auth.profile.contact,
      updatedAt: new Date(),
    })
    .where(eq(profiles.auth0Sub, auth.user.sub))
    .returning();

  return NextResponse.json({ profile: updated });
}
