import type { Metadata } from "next";
import { AccountDashboard } from "@/components/account-dashboard";
import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Your account",
  description: "Manage your Food For Everyone profile and delivery addresses.",
};

export const instant = false;

export default async function AccountPage() {
  const session = await requireUser();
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
      profile={{
        name: session.user.name,
        email: session.user.email,
        phone: session.user.phone,
        institution: session.user.institution,
        department: session.user.department,
        role: session.user.role,
      }}
    />
  );
}
