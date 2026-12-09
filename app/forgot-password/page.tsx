import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Request a secure password reset link for your account.",
};

export default function ForgotPasswordPage() {
  return <AuthForm mode="forgot-password" />;
}
