"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { addressSchema } from "@/lib/validation/auth";

export type AddressActionState = {
  error?: string;
  success?: string;
};

function readFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function saveAddress(
  _previousState: AddressActionState,
  formData: FormData,
): Promise<AddressActionState> {
  const session = await getCurrentSession();

  if (!session) {
    return { error: "Please sign in again before saving an address." };
  }

  const parsed = addressSchema.safeParse({
    id: readFormString(formData, "id") || undefined,
    addressLine1: readFormString(formData, "addressLine1"),
    addressLine2: readFormString(formData, "addressLine2"),
    city: readFormString(formData, "city"),
    state: readFormString(formData, "state"),
    postalCode: readFormString(formData, "postalCode"),
    landmark: readFormString(formData, "landmark"),
    isDefault: formData.get("isDefault") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the address details." };
  }

  const saved = await prisma.$transaction(async (transaction) => {
    const currentAddress = parsed.data.id
      ? await transaction.deliveryAddress.findFirst({
          where: { id: parsed.data.id, userId: session.user.id },
        })
      : null;

    if (parsed.data.id && !currentAddress) {
      return false;
    }

    const addressCount = await transaction.deliveryAddress.count({
      where: { userId: session.user.id },
    });
    const isDefault =
      parsed.data.isDefault || addressCount === 0 || currentAddress?.isDefault === true;

    if (isDefault) {
      await transaction.deliveryAddress.updateMany({
        where: { userId: session.user.id },
        data: { isDefault: false },
      });
    }

    const addressData = {
      addressLine1: parsed.data.addressLine1,
      addressLine2: parsed.data.addressLine2 || null,
      city: parsed.data.city,
      state: parsed.data.state,
      postalCode: parsed.data.postalCode || null,
      landmark: parsed.data.landmark || null,
      isDefault,
    };

    if (currentAddress) {
      await transaction.deliveryAddress.update({
        where: { id: currentAddress.id },
        data: addressData,
      });
    } else {
      await transaction.deliveryAddress.create({
        data: { ...addressData, userId: session.user.id },
      });
    }

    return true;
  });

  if (!saved) {
    return { error: "That address is no longer available on your account." };
  }

  revalidatePath("/account/profile");
  return { success: "Address saved." };
}

export async function deleteAddress(
  _previousState: AddressActionState,
  formData: FormData,
): Promise<AddressActionState> {
  const session = await getCurrentSession();

  if (!session) {
    return { error: "Please sign in again before removing an address." };
  }

  const id = readFormString(formData, "id").trim();
  if (!id) {
    return { error: "Choose an address to remove." };
  }

  const deleted = await prisma.$transaction(async (transaction) => {
    const address = await transaction.deliveryAddress.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!address) {
      return false;
    }

    await transaction.deliveryAddress.delete({
      where: { id: address.id },
    });

    if (address.isDefault) {
      const nextAddress = await transaction.deliveryAddress.findFirst({
        where: { userId: session.user.id },
        orderBy: { createdAt: "asc" },
      });

      if (nextAddress) {
        await transaction.deliveryAddress.update({
          where: { id: nextAddress.id },
          data: { isDefault: true },
        });
      }
    }

    return true;
  });

  if (!deleted) {
    return { error: "That address is no longer available on your account." };
  }

  revalidatePath("/account/profile");
  return { success: "Address removed." };
}
