import { NextResponse } from "next/server";
import { and, asc, eq, isNull } from "drizzle-orm";
import { chatRooms } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile } from "@/lib/authz";
import type { InferSelectModel } from "drizzle-orm";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");
  const orgSub = searchParams.get("orgSub");
  const db = await getDb();
  let rooms: InferSelectModel<typeof chatRooms>[] = [];
  if (projectId && orgSub) {
    rooms = await db
      .select()
      .from(chatRooms)
      .where(and(eq(chatRooms.projectId, Number(projectId)), eq(chatRooms.orgSub, orgSub)))
      .orderBy(asc(chatRooms.createdAt))
      .limit(1);
  } else if (projectId) {
    rooms = await db
      .select()
      .from(chatRooms)
      .where(and(eq(chatRooms.projectId, Number(projectId)), isNull(chatRooms.orgSub)))
      .orderBy(asc(chatRooms.createdAt))
      .limit(1);
  } else if (orgSub) {
    rooms = await db
      .select()
      .from(chatRooms)
      .where(and(eq(chatRooms.orgSub, orgSub), isNull(chatRooms.projectId)))
      .orderBy(asc(chatRooms.createdAt))
      .limit(1);
  } else {
    rooms = await db.select().from(chatRooms);
  }
  return NextResponse.json({ rooms });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const body = (await request.json()) as Record<string, unknown>;
  const db = await getDb();
  const org = (body.orgSub as string) || null;
  const project = typeof body.projectId === "number" ? body.projectId : null;
  const existing =
    project && org
      ? await db
          .select()
          .from(chatRooms)
          .where(and(eq(chatRooms.projectId, project), eq(chatRooms.orgSub, org)))
          .orderBy(asc(chatRooms.createdAt))
          .limit(1)
      : project
      ? await db
          .select()
          .from(chatRooms)
          .where(and(eq(chatRooms.projectId, project), isNull(chatRooms.orgSub)))
          .orderBy(asc(chatRooms.createdAt))
          .limit(1)
      : org
      ? await db
          .select()
          .from(chatRooms)
          .where(and(eq(chatRooms.orgSub, org), isNull(chatRooms.projectId)))
          .orderBy(asc(chatRooms.createdAt))
          .limit(1)
      : [];

  if (existing.length) {
    return NextResponse.json({ room: existing[0] });
  }

  const [room] = await db
    .insert(chatRooms)
    .values({
      orgSub: org,
      projectId: project,
      title: (body.title as string) ?? "Chat room",
    })
    .returning();
  return NextResponse.json({ room });
}
