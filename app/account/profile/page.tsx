import type { Metadata } from "next";
import { AccountDashboard } from "@/components/account-dashboard";
import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Your profile",
  description: "Manage your Food For Everyone profile and delivery addresses.",
};

export const instant = false;

type ProfilePageProps = {
  searchParams: Promise<{ checkout?: string }>;
};

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const [session, query] = await Promise.all([requireUser(), searchParams]);
  const addresses = await prisma.deliveryAddress.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      state: true,
      postalCode: true,
      landmark: true,
      isDefault: true,
    },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });

  return (
    <AccountDashboard
      addresses={addresses}
      checkoutAddressRequired={query.checkout === "address-required" && addresses.length === 0}
      profile={{
        name: session.user.name,
        email: session.user.email,
        phone: session.user.phone,
        institution: session.user.institution ?? "",
        department: session.user.department ?? "",
        role: session.user.role,
      }}
    />
  );
}
