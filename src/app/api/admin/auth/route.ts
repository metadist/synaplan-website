/**
 * Admin auth routes:
 *   POST   /api/admin/auth  — login (email + password → session cookie)
 *   DELETE /api/admin/auth  — logout (clears session cookie)
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE,
  adminSessionCookieOptions,
  encodeAdminSession,
} from "@/lib/admin-session";
import { limitFromEnv, takePlaces, type Place } from "@/lib/rate-limit";
import { visitorAddress } from "@/lib/visitor-address";

export const runtime = "nodejs";

/**
 * Wrong passwords per 15 minutes: from one connection, and for one account
 * from any connection. A full window answers 429 before the password is
 * looked at. 0 switches a limit off.
 *
 * Every try takes its place before the account is read and the password is
 * compared, and a correct password gives it back. Tries that arrive
 * together therefore cannot all get past a window that has one place left.
 */
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_EMAIL_KEY_CHARS = 254;
const CONNECTION_POOL = "admin-login:connection";
const ACCOUNT_POOL = "admin-login:account";

function connectionLimit(): number {
  return limitFromEnv("ADMIN_LOGIN_IP_LIMIT", 20);
}

function accountLimit(): number {
  return limitFromEnv("ADMIN_LOGIN_EMAIL_LIMIT", 10);
}

// ─── POST /api/admin/auth (login) ─────────────────────────────────────────────

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { email, password } =
    body && typeof body === "object"
      ? (body as { email?: unknown; password?: unknown })
      : {};

  if (typeof email !== "string" || typeof password !== "string") {
    return NextResponse.json(
      { error: "email and password are required" },
      { status: 400 },
    );
  }

  const places: Place[] = [
    {
      pool: CONNECTION_POOL,
      id: visitorAddress(req.headers),
      limit: connectionLimit(),
    },
    {
      pool: ACCOUNT_POOL,
      id: email.trim().toLowerCase().slice(0, MAX_EMAIL_KEY_CHARS),
      limit: accountLimit(),
    },
  ];
  const attempt = takePlaces(places, LOGIN_WINDOW_MS);
  if (!attempt.taken) {
    return NextResponse.json(
      {
        error:
          "Too many sign-in attempts. Please wait a few minutes and try again.",
        code: "rate_limited",
      },
      {
        status: 429,
        headers: { "Retry-After": String(attempt.retryAfterSeconds) },
      },
    );
  }

  let user: Awaited<ReturnType<typeof prisma.adminUser.findUnique>>;
  let valid: boolean;
  try {
    user = await prisma.adminUser.findUnique({ where: { email } });
    // Constant-time comparison even on user-not-found
    const hash =
      user?.password ?? "$2b$12$invalidhashplaceholderXXXXXXXXXXXXXX";
    valid = await bcrypt.compare(password, hash);
  } catch (err) {
    // The database did not answer: nobody typed a wrong password. Nothing
    // is counted, or an outage would lock out the people who kept trying,
    // and keep them out after it is over.
    attempt.giveBack();
    console.error("[admin/auth] sign-in could not be checked", err);
    return NextResponse.json(
      {
        error:
          "Sign-in is not available right now. Please try again in a moment.",
        code: "unavailable",
      },
      { status: 503 },
    );
  }

  if (!user || !valid) {
    // The places stay taken: this is what the windows count.
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 },
    );
  }
  attempt.giveBack();

  const token = await encodeAdminSession({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  if (!token) {
    return NextResponse.json(
      { error: "Session encoding failed" },
      { status: 500 },
    );
  }

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, adminSessionCookieOptions());

  return NextResponse.json({ ok: true, name: user.name, email: user.email });
}

// ─── DELETE /api/admin/auth (logout) ─────────────────────────────────────────

export async function DELETE() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
  return NextResponse.json({ ok: true });
}
