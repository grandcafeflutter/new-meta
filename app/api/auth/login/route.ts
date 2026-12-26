import { NextResponse } from "next/server";

const LOGIN_USERNAME = "metalworkadmin";
const LOGIN_PASSWORD = "metalworkadmin@2027";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { username?: unknown; password?: unknown } | null;

  if (body?.username !== LOGIN_USERNAME || body?.password !== LOGIN_PASSWORD) {
    return NextResponse.json({ error: "The username or password is incorrect." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("metalwork-auth", "authenticated", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
