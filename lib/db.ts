import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";

export async function getDb() {
  const { env } = await getCloudflareContext({ async: true });
  const dbBinding = env.ENERGLEE_DB;

  return drizzle(dbBinding);
}
