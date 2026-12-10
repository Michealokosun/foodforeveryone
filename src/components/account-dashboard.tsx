"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AddressManager, type DeliveryAddressView } from "@/components/address-manager";
import { authClient } from "@/lib/auth-client";
import type { UserRole } from "@/lib/auth-roles";
import { profileSchema } from "@/lib/validation/auth";
import Image from "next/image";

export type AccountProfile = {
  name: string;
  email: string;
  phone: string;
  institution: string;
  department: string;
  role: UserRole;
};

export function AccountDashboard({
  addresses,
  checkoutAddressRequired = false,
  profile,
}: {
  addresses: DeliveryAddressView[];
  checkoutAddressRequired?: boolean;
  profile: AccountProfile;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [signOutError, setSignOutError] = useState("");

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const parsed = profileSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Check your profile details.");
      return;
    }

    try {
      setPending(true);
      const result = await authClient.updateUser(parsed.data);
      if (result.error) {
        setErrorMessage("We couldn’t save your profile. Please try again.");
        return;
      }

      setStatusMessage("Your profile has been updated.");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving your profile.",
      );
    } finally {
      setPending(false);
    }
  }

  async function signOut() {
    setSignOutError("");

    try {
      const result = await authClient.signOut();
      if (result.error) {
        setSignOutError("We couldn’t sign you out. Please try again.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Something went wrong while signing out.",
      );
    }
  }

  return (
    <main className="account-page account-page--dashboard" id="main-content">
      <div className="account-dashboard">
        <header className="account-dashboard__header">
          <div className="account-dashboard__link">
            <Link className="eyebrow" href="/account">
             <span><Image src="/arrow-left-svgrepo-com.svg" alt="Dashboard" width={20} height={20} /></span> <p className="eyebrow-text">Back to dashboard</p>
            </Link>
            <h1>Your profile</h1>
            <p>Manage your details and where your Moi Moi should be delivered.</p>
          </div>
          <div className="account-dashboard__actions">
            {profile.role === "admin" && (
              <Link className="button button--outline" href="/admin">
                Admin area
              </Link>
            )}
            {profile.role === "staff" && (
              <Link className="button button--outline" href="/staff">
                Staff area
              </Link>
            )}
            <button className="button button--outline" onClick={signOut} type="button">
              Sign out
            </button>
          </div>
          {signOutError && (
            <p className="auth-form__message auth-form__message--error" role="alert">
              {signOutError}
            </p>
          )}
        </header>

        {checkoutAddressRequired && (
          <p className="auth-form__message" role="status">
            Add a delivery address to continue with your subscription checkout.
          </p>
        )}

        <section aria-labelledby="profile-details-heading" className="profile-section">
          <div className="profile-section__heading">
            <div>
              <p className="eyebrow">Your information</p>
              <h2 id="profile-details-heading">Profile details</h2>
            </div>
          </div>
          <form className="auth-form" onSubmit={saveProfile}>
            <div className="auth-form__fields account-profile__fields">
              <label className="auth-form__field">
                <span>Full name<span aria-hidden="true" className="required-marker">*</span></span>
                <input
                  autoComplete="name"
                  className="auth-form__input"
                  defaultValue={profile.name}
                  maxLength={100}
                  minLength={2}
                  name="name"
                  required
                />
              </label>
              <label className="auth-form__field">
                <span>Email</span>
                <input className="auth-form__input" disabled value={profile.email} />
              </label>
              <label className="auth-form__field">
                <span>Phone number<span aria-hidden="true" className="required-marker">*</span></span>
                <input
                  autoComplete="tel"
                  className="auth-form__input"
                  defaultValue={profile.phone}
                  maxLength={24}
                  minLength={7}
                  name="phone"
                  required
                  type="tel"
                />
              </label>
              <label className="auth-form__field">
                <span>Institution<span aria-hidden="true" className="required-marker">*</span></span>
                <input
                  autoComplete="organization"
                  className="auth-form__input"
                  defaultValue={profile.institution}
                  maxLength={120}
                  minLength={2}
                  name="institution"
                  required
                />
              </label>
              <label className="auth-form__field">
                <span>Department<span aria-hidden="true" className="required-marker">*</span></span>
                <input
                  autoComplete="organization-title"
                  className="auth-form__input"
                  defaultValue={profile.department}
                  maxLength={120}
                  minLength={2}
                  name="department"
                  required
                />
              </label>
            </div>
            {errorMessage && (
              <p className="auth-form__message auth-form__message--error" role="alert">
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
              {pending ? "Saving…" : "Save profile"}
            </button>
          </form>
        </section>

        <AddressManager addresses={addresses} />
      </div>
    </main>
  );
}
