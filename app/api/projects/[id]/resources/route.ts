import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  TransactionInstruction,
  clusterApiUrl,
} from "@solana/web3.js";
import { projectResources } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile, assertRole } from "@/lib/authz";

const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

const sha256Hex = async (value: string) => {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

const loadPayerKey = () => {
  const raw = process.env.SOLANA_PAYER_PRIVATE_KEY;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return Uint8Array.from(parsed);
  } catch {
    return null;
  }
};

const resolveCluster = () => {
  const cluster = (process.env.SOLANA_CLUSTER ?? "devnet").trim();
  if (cluster === "mainnet-beta" || cluster === "testnet" || cluster === "devnet") {
    return cluster;
  }
  return "devnet";
};

const resolveRpcUrl = (cluster: "devnet" | "testnet" | "mainnet-beta") => {
  return process.env.SOLANA_RPC_URL ?? clusterApiUrl(cluster);
};

const anchorResourceHash = async (hash: string) => {
  const secret = loadPayerKey();
  if (!secret) return null;
  const cluster = resolveCluster();
  const connection = new Connection(resolveRpcUrl(cluster), "confirmed");
  const payer = Keypair.fromSecretKey(secret);
  const instruction = new TransactionInstruction({
    keys: [],
    programId: MEMO_PROGRAM_ID,
    data: Buffer.from(hash, "utf8"),
  });
  const tx = new Transaction().add(instruction);
  const signature = await connection.sendTransaction(tx, [payer], {
    preflightCommitment: "confirmed",
  });
  await connection.confirmTransaction(signature, "confirmed");
  return { signature, cluster };
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(projectResources)
    .where(eq(projectResources.projectId, Number(id)));
  return NextResponse.json({ resources: rows });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["developer"]);
  if (forbid) return forbid;

  const body = (await request.json()) as Record<string, unknown>;
  const createdAt = new Date();
  const resourceType =
    typeof body.resourceType === "string" && body.resourceType.trim()
      ? body.resourceType.trim()
      : "resource";
  const title =
    typeof body.title === "string" && body.title.trim()
      ? body.title.trim()
      : resourceType === "contact"
        ? "Contact info"
        : "Resource";
  const url =
    typeof body.url === "string"
      ? body.url.trim()
      : "";
  const contactEmail =
    typeof body.contactEmail === "string" && body.contactEmail.trim()
      ? body.contactEmail.trim()
      : null;
  const contactPhone =
    typeof body.contactPhone === "string" && body.contactPhone.trim()
      ? body.contactPhone.trim()
      : null;
  const resourcePayload = {
    projectId: Number(id),
    title,
    url,
    resourceType,
    contactEmail,
    contactPhone,
    category: (body.category as string) || null,
    description: (body.description as string) || null,
    createdAt: createdAt.getTime(),
  };
  const resourceHash = await sha256Hex(JSON.stringify(resourcePayload));
  let solanaTxSignature: string | null = null;
  let solanaCluster: string | null = null;

  try {
    const anchored = await anchorResourceHash(resourceHash);
    if (anchored) {
      solanaTxSignature = anchored.signature;
      solanaCluster = anchored.cluster;
    }
  } catch {
    solanaTxSignature = null;
    solanaCluster = null;
  }

  const db = await getDb();
  const [resource] = await db
    .insert(projectResources)
    .values({
      projectId: Number(id),
      title: resourcePayload.title,
      url: resourcePayload.url,
      resourceType,
      category: resourcePayload.category,
      contactEmail,
      contactPhone,
      starred: Boolean(body.starred),
      starReason: (body.starReason as string) || null,
      description: resourcePayload.description,
      resourceHash,
      solanaTxSignature,
      solanaCluster,
      createdAt,
    })
    .returning();
  return NextResponse.json({ resource });
}

export async function PATCH(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["developer"]);
  if (forbid) return forbid;

  const body = (await request.json()) as Record<string, unknown>;
  const resourceId = Number(body.resourceId);
  if (!resourceId) {
    return NextResponse.json({ error: "resourceId required" }, { status: 400 });
  }

  const db = await getDb();
  const [updated] = await db
    .update(projectResources)
    .set({
      starred: typeof body.starred === "boolean" ? body.starred : undefined,
      starReason: (body.starReason as string) ?? null,
    })
    .where(eq(projectResources.id, resourceId))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ resource: updated });
}
