import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Set a new password for your Food For Everyone account.",
};

export const instant = false;

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token } = await searchParams;

  return <AuthForm mode="reset-password" resetToken={token} />;
}
