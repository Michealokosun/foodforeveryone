"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useState,
  type FormEvent,
  type HTMLInputTypeAttribute,
  type InputHTMLAttributes,
} from "react";
import { authClient } from "@/lib/auth-client";
import {
  resetPasswordSchema,
  resetRequestSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validation/auth";

type AuthFormMode = "login" | "register" | "forgot-password" | "reset-password";

type AuthFormProps = {
  mode: AuthFormMode;
  passwordReset?: boolean;
  redirectTo?: string;
  resetToken?: string;
};

type FieldProps = {
  autoComplete: string;
  id: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  label: string;
  maxLength?: number;
  minLength?: number;
  name: string;
  pattern?: string;
  required?: boolean;
  type?: HTMLInputTypeAttribute;
};

function Field({
  autoComplete,
  id,
  inputMode,
  label,
  maxLength,
  minLength,
  name,
  pattern,
  required = true,
  type = "text",
}: FieldProps) {
  return (
    <label className="auth-form__field" htmlFor={id}>
      <span>
        {label}
        {required && (
          <span aria-hidden="true" className="required-marker">
            *
          </span>
        )}
      </span>
      <input
        autoComplete={autoComplete}
        className="auth-form__input"
        id={id}
        inputMode={inputMode}
        maxLength={maxLength}
        minLength={minLength}
        name={name}
        pattern={pattern}
        required={required}
        type={type}
      />
    </label>
  );
}

export function AuthForm({
  mode,
  passwordReset = false,
  redirectTo = "/account/",
  resetToken,
}: AuthFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isForgotPassword = mode === "forgot-password";
  const checkoutQuery = redirectTo.startsWith("/checkout?")
    ? redirectTo.slice("/checkout".length)
    : "";
  const title = {
    login: "Welcome back",
    register: "Create your account",
    "forgot-password": "Reset your password",
    "reset-password": "Choose a new password",
  }[mode];
  const description = {
    login: "Sign in to manage your plan and delivery details.",
    register: "Create an account to save your profile and delivery address.",
    "forgot-password": "We’ll email a reset link if an account matches.",
    "reset-password": "Choose a strong password you have not used here before.",
  }[mode];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    const values = Object.fromEntries(
      new FormData(event.currentTarget).entries(),
    );

    try {
      setPending(true);

      if (isLogin) {
        const parsed = signInSchema.safeParse(values);
        if (!parsed.success) {
          setErrorMessage(
            parsed.error.issues[0]?.message ?? "Check your details.",
          );
          return;
        }

        const result = await authClient.signIn.email({
          ...parsed.data,
          callbackURL: redirectTo,
        },{
          onError: (ctx) => {
            setErrorMessage(
              `We couldn’t sign you in.${ctx.error.message}`,
            );
          }
        });
        if (result.error) {
          return;
        }

        router.replace(redirectTo);
        router.refresh();
        return;
      }

      if (isRegister) {
        const parsed = signUpSchema.safeParse(values);
        if (!parsed.success) {
          setErrorMessage(
            parsed.error.issues[0]?.message ?? "Check your details.",
          );
          return;
        }

        const result = await authClient.signUp.email({
          name: parsed.data.name,
          email: parsed.data.email,
          password: parsed.data.password,
          phone: parsed.data.phone,
          callbackURL: redirectTo,
        }, {
          onError: (ctx) => {
            setErrorMessage(
              `We couldn’t create your account.${ctx.error.message}`,
            );
          }
        });
        if (result.error) {
          return;
        }

        router.replace(redirectTo);
        router.refresh();
        return;
      }

      if (isForgotPassword) {
        const parsed = resetRequestSchema.safeParse(values);
        if (!parsed.success) {
          setErrorMessage(
            parsed.error.issues[0]?.message ?? "Enter a valid email.",
          );
          return;
        }

        const result = await authClient.requestPasswordReset({
          email: parsed.data.email,
          redirectTo: `${window.location.origin}/reset-password`,
        }, {
          onError: (ctx) => {
            setErrorMessage(
             `${ctx.error.message}`,
            );
          }
        });
        if (result.error) {
          return;
        }

        setStatusMessage(
          "If an account matches that email, a password reset link will be sent.",
        );
        return;
      }

      if (!resetToken) {
        setErrorMessage(
          "This reset link is invalid or expired. Request a new one.",
        );
        return;
      }

      const parsed = resetPasswordSchema.safeParse(values);
      if (!parsed.success) {
        setErrorMessage(
          parsed.error.issues[0]?.message ?? "Check your password.",
        );
        return;
      }

      const result = await authClient.resetPassword({
        newPassword: parsed.data.password,
        token: resetToken,
      },{
        onError: (ctx) => {
          setErrorMessage(
            `We couldn’t reset your password.${ctx.error.message}`,
          );
        }
      });
      if (result.error) {
        setErrorMessage(
          "This reset link is invalid or expired. Request a new one.",
        );
        return;
      }

      router.replace("/login?password-reset=success");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="account-page" id="main-content">
      <section className="account-card account-card--form">
        <p className="eyebrow">Food For Everyone account</p>
        <h1>{title}</h1>
        <p className="account-card__description">{description}</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-form__fields">
            {isLogin && (
              <>
                <Field
                  autoComplete="email"
                  id="login-email"
                  label="Email"
                  name="email"
                  type="email"
                />
                <Field
                  autoComplete="current-password"
                  id="login-password"
                  label="Password"
                  name="password"
                  type="password"
                  minLength={8}
                  maxLength={128}
                />
              </>
            )}

            {isRegister && (
              <>
                <Field
                  autoComplete="name"
                  id="register-name"
                  label="Full name"
                  name="name"
                  maxLength={100}
                  minLength={2}
                />
                <Field
                  autoComplete="email"
                  id="register-email"
                  label="Email"
                  name="email"
                  type="email"
                  maxLength={254}
                />
                <Field
                  autoComplete="tel"
                  id="register-phone"
                  inputMode="numeric"
                  label="WhatsApp number"
                  name="phone"
                  maxLength={11}
                  minLength={11}
                  pattern="[0-9]{11}"
                  type="tel"
                />
                <Field
                  autoComplete="new-password"
                  id="register-password"
                  label="Password"
                  name="password"
                  type="password"
                  minLength={8}
                  maxLength={128}
                />
                <Field
                  autoComplete="new-password"
                  id="register-confirm-password"
                  label="Confirm password"
                  name="confirmPassword"
                  type="password"
                  minLength={8}
                  maxLength={128}
                />
              </>
            )}

            {isForgotPassword && (
              <Field
                autoComplete="email"
                id="reset-request-email"
                label="Email"
                name="email"
                type="email"
                maxLength={254}
              />
            )}

            {mode === "reset-password" && (
              <>
                <Field
                  autoComplete="new-password"
                  id="reset-new-password"
                  label="New password"
                  name="password"
                  type="password"
                  minLength={8}
                  maxLength={128}
                />
                <Field
                  autoComplete="new-password"
                  id="reset-confirm-password"
                  label="Confirm new password"
                  name="confirmPassword"
                  type="password"
                  minLength={8}
                  maxLength={128}
                />
              </>
            )}
          </div>

          {errorMessage && (
            <p
              className="auth-form__message auth-form__message--error"
              role="alert"
            >
              {errorMessage}
            </p>
          )}
          {statusMessage && (
            <p className="auth-form__message" role="status">
              {statusMessage}
            </p>
          )}

          <button
            className="button button--orange auth-form__submit"
            disabled={pending}
            type="submit"
          >
            {pending
              ? "Please wait…"
              : isLogin
                ? "Sign in"
                : isRegister
                  ? "Create account"
                  : isForgotPassword
                    ? "Send reset link"
                    : "Save new password"}
          </button>
        </form>

        <div className="account-card__actions">
          {isLogin && (
            <>
              {passwordReset && (
                <p className="auth-form__message" role="status">
                  Your password has been updated. Sign in with your new
                  password.
                </p>
              )}
              <Link className="text-link" href="/forgot-password">
                Forgot your password?
              </Link>
              <Link className="text-link" href={`/register${checkoutQuery}`}>
                New here? Create an account
              </Link>
            </>
          )}
          {isRegister && (
            <Link className="text-link" href={`/login${checkoutQuery}`}>
              Already have an account? Sign in
            </Link>
          )}
          {(isForgotPassword || mode === "reset-password") && (
            <Link className="text-link" href="/login">
              Back to sign in
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
