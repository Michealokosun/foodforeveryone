import { z } from "zod";

const emailSchema = z.string().trim().email().max(254);
const passwordSchema = z.string().min(8).max(128);
const phoneSchema = z
  .string()
  .regex(/^\d{11}$/, "Phone number must be exactly 11 digits.");
const optionalProfileFieldSchema = z.string().trim().max(120).optional();

export const signInSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const resetRequestSchema = z.object({
  email: emailSchema,
});

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
    phone: phoneSchema,
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema,
  institution: optionalProfileFieldSchema,
  department: optionalProfileFieldSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const addressSchema = z.object({
  id: z.string().min(1).optional(),
  addressLine1: z.string().trim().min(4).max(160),
  addressLine2: z.string().trim().max(160),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().max(20),
  landmark: z.string().trim().max(160),
  isDefault: z.boolean(),
});

export type AddressInput = z.infer<typeof addressSchema>;
