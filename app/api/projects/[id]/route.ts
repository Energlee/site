import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { projects } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile, assertRole } from "@/lib/authz";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = await getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, Number(id)));

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const projectId = Number(id);
  const db = await getDb();
  const [existing] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId));

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.developerSub !== auth.user.sub) {
    const forbid = assertRole(auth.profile, ["developer"]);
    if (forbid) return forbid;
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const patch = {
    name: (body.name as string) ?? existing.name,
    slug: (body.slug as string) ?? existing.slug,
    status: (body.status as string) ?? existing.status,
    type: (body.type as string) ?? existing.type,
    capacityMw:
      typeof body.capacityMw === "number" ? body.capacityMw : existing.capacityMw,
    homesPowered:
      typeof body.homesPowered === "number"
        ? body.homesPowered
        : existing.homesPowered,
    summary: (body.summary as string) ?? existing.summary,
    description: (body.description as string) ?? existing.description,
    serviceZip: (body.serviceZip as string) ?? existing.serviceZip,
    serviceLat:
      typeof body.serviceLat === "number" ? body.serviceLat : existing.serviceLat,
    serviceLng:
      typeof body.serviceLng === "number" ? body.serviceLng : existing.serviceLng,
    serviceRadiusKm:
      typeof body.serviceRadiusKm === "number"
        ? body.serviceRadiusKm
        : existing.serviceRadiusKm,
    startPeriod: (body.startPeriod as string) ?? existing.startPeriod,
    endPeriod: (body.endPeriod as string) ?? existing.endPeriod,
    updatedAt: new Date(),
  };

  const [updated] = await db
    .update(projects)
    .set(patch)
    .where(eq(projects.id, projectId))
    .returning();

  return NextResponse.json({ project: updated });
}
