import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { UserRole } from "@/lib/auth-roles";

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireUser() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function requireRoles(roles: readonly UserRole[]) {
  const session = await requireUser();

  if (!roles.includes(session.user.role)) {
    redirect("/account");
  }

  return session;
}
