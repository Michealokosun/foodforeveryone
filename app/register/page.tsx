import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentSession } from "@/lib/auth-guard";
import { getCheckoutUrl } from "@/lib/checkout-url";

export const metadata: Metadata = {
  title: "Join Food For Everyone",
  description: "Registration for Food For Everyone Moi Moi subscriptions.",
};

export const instant = false;

type RegisterPageProps = {
  searchParams: Promise<{ plan?: string; duration?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const [session, query] = await Promise.all([getCurrentSession(), searchParams]);
  const redirectTo = getCheckoutUrl(query.plan, query.duration);

  if (session) {
    redirect(redirectTo);
  }

  return <AuthForm mode="register" redirectTo={redirectTo} />;
}
