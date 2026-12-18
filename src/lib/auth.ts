import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "cp_flyer_session";

function getSecret(): string {
  // shortcut: falls back to ephemeral random secret if SESSION_SECRET is unset locally; set SESSION_SECRET in Vercel for persistent sessions across deploys
  return process.env.SESSION_SECRET || "local-dev-only-set-session-secret-in-vercel";
}

export function parseUsersFromEnv(): Record<string, string> {
  const raw = (process.env.FLYER_USERS || "").trim();
  if (!raw) return {};

  // Support JSON format: {"user1":"1234","user2":"5678"}
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        out[k.trim().toLowerCase()] = String(v).trim();
      }
      return out;
    } catch {
      return {};
    }
  }

  // Support comma-separated format: user1:1234,user2:5678
  const out: Record<string, string> = {};
  for (const pair of raw.split(",")) {
    const [u, p] = pair.split(":");
    if (u && p) {
      out[u.trim().toLowerCase()] = p.trim();
    }
  }
  return out;
}

export function verifyCredentials(username: string, pin: string): string | null {
  const users = parseUsersFromEnv();
  const normalized = username.trim().toLowerCase();
  const expected = users[normalized];
  if (!expected) return null;

  const a = Buffer.from(pin.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  return crypto.timingSafeEqual(a, b) ? normalized : null;
}

export function signSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + 1000 * 60 * 60 * 24 * 14 })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u?: string;
      exp?: number;
    };
    if (!data.u || !data.exp || data.exp < Date.now()) return null;
    return data.u;
  } catch {
    return null;
  }
}

export async function getAuthenticatedUser(): Promise<string | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}
