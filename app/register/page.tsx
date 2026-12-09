import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentSession } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Join Food For Everyone",
  description: "Registration for Food For Everyone Moi Moi subscriptions.",
};

export const instant = false;

export default async function RegisterPage() {
  const session = await getCurrentSession();

  if (session) {
    redirect("/account");
  }

  return <AuthForm mode="register" />;
}
