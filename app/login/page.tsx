import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentSession } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "My plan",
  description: "Customer sign-in for Food For Everyone subscriptions.",
};

export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{ "password-reset"?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [session, query] = await Promise.all([
    getCurrentSession(),
    searchParams,
  ]);

  if (session) {
    redirect("/account");
  }

  return (
    <AuthForm mode="login" passwordReset={query["password-reset"] === "success"} />
  );
}
