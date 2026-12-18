import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  parseUsersFromEnv,
  SESSION_COOKIE,
  signSessionToken,
  verifyCredentials,
} from "@/lib/auth";

export async function GET() {
  const user = await getAuthenticatedUser();
  const configured = Object.keys(parseUsersFromEnv()).length > 0;
  return NextResponse.json({ user, configured });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    username?: string;
    pin?: string;
  };

  if (!body.username || !body.pin) {
    return NextResponse.json({ error: "Username and PIN are required." }, { status: 400 });
  }

  const usersConfigured = Object.keys(parseUsersFromEnv()).length > 0;
  if (!usersConfigured) {
    return NextResponse.json(
      { error: "FLYER_USERS environment variable is not configured on this server." },
      { status: 503 }
    );
  }

  const verifiedUser = verifyCredentials(body.username, body.pin);
  if (!verifiedUser) {
    return NextResponse.json({ error: "Invalid username or PIN." }, { status: 401 });
  }

  const token = signSessionToken(verifiedUser);
  const res = NextResponse.json({ user: verifiedUser });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
