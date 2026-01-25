import { Auth0Client } from "@auth0/nextjs-auth0/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Auth0Env = {
  APP_BASE_URL?: string;
  AUTH0_SECRET?: string;
  AUTH0_DOMAIN?: string;
  AUTH0_CLIENT_ID?: string;
  AUTH0_CLIENT_SECRET?: string;
};

async function loadEnv(): Promise<Auth0Env> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env ?? {}) as Auth0Env;
  } catch {
    return {};
  }
}

function resolveEnv(env: Auth0Env) {
  return {
    appBaseUrl: env.APP_BASE_URL ?? process.env.APP_BASE_URL,
    secret: env.AUTH0_SECRET ?? process.env.AUTH0_SECRET,
    domain: env.AUTH0_DOMAIN ?? process.env.AUTH0_DOMAIN,
    clientId: env.AUTH0_CLIENT_ID ?? process.env.AUTH0_CLIENT_ID,
    clientSecret: env.AUTH0_CLIENT_SECRET ?? process.env.AUTH0_CLIENT_SECRET,
  };
}

export async function getAuth0Client() {
  const env = await loadEnv();
  return new Auth0Client(resolveEnv(env));
}
