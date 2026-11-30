import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_SECONDS, adminConfigured, clearMisses, createSession, lockedOut, passwordMatches, recordMiss, verifySession } from "@/lib/adminSession";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/** Is this browser signed in as admin? */
export async function GET() {
  const jar = await cookies();
  return NextResponse.json({ admin: verifySession(jar.get(ADMIN_COOKIE)?.value), configured: adminConfigured() }, { headers: noStore });
}

/** Sign in with { password }. */
export async function POST(req: Request) {
  if (!adminConfigured()) {
    return NextResponse.json({ admin: false, error: "Admin login isn't set up on this server (set ADMIN_PASSWORD and a 32+ character ADMIN_SECRET)." }, { status: 503, headers: noStore });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  if (lockedOut(ip)) {
    return NextResponse.json({ admin: false, error: "Too many wrong tries. Wait 15 minutes and try again." }, { status: 429, headers: noStore });
  }
  let password = "";
  try {
    const body = await req.json();
    if (typeof body?.password === "string") password = body.password.slice(0, 256);
  } catch {
    // Treated as an empty password below.
  }

  if (!passwordMatches(password)) {
    recordMiss(ip);
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 900));
    return NextResponse.json({ admin: false, error: "That password isn't right." }, { status: 401, headers: noStore });
  }

  clearMisses(ip);
  const res = NextResponse.json({ admin: true }, { headers: noStore });
  res.cookies.set(ADMIN_COOKIE, createSession(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return res;
}

/** Sign out. */
export async function DELETE() {
  const res = NextResponse.json({ admin: false }, { headers: noStore });
  res.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return res;
}
