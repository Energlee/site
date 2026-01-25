import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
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
    rooms = await db.select().from(chatRooms).where(
      and(eq(chatRooms.projectId, Number(projectId)), eq(chatRooms.orgSub, orgSub))
    );
  } else if (projectId) {
    rooms = await db
      .select()
      .from(chatRooms)
      .where(eq(chatRooms.projectId, Number(projectId)));
  } else if (orgSub) {
    rooms = await db.select().from(chatRooms).where(eq(chatRooms.orgSub, orgSub));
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
  const [room] = await db
    .insert(chatRooms)
    .values({
      orgSub: (body.orgSub as string) || null,
      projectId: typeof body.projectId === "number" ? body.projectId : null,
      title: (body.title as string) ?? "Chat room",
    })
    .returning();
  return NextResponse.json({ room });
}
