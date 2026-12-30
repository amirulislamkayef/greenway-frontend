import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({ plugins: [jwtClient()] });
export const { signIn, signUp, signOut, useSession } = authClient;

let cachedToken = null;
let cachedAt = 0;
/** Fetch a Better Auth JWT (signed, JWKS-verifiable by Express) for API calls. */
export async function getAccessToken(force = false) {
  if (!force && cachedToken && Date.now() - cachedAt < 10 * 60 * 1000) return cachedToken;
  try {
    const res = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.token) { cachedToken = json.token; cachedAt = Date.now(); return cachedToken; }
  } catch {}
  return null;
}
export function clearAccessToken() { cachedToken = null; cachedAt = 0; }
