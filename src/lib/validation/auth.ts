import { z } from "zod";

const emailSchema = z.string().trim().email().max(254);
const passwordSchema = z.string().min(8).max(128);
const phoneSchema = z.string().trim().min(7).max(24);
const institutionSchema = z.string().trim().min(2).max(120);
const departmentSchema = z.string().trim().min(2).max(120);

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
    institution: institutionSchema,
    department: departmentSchema,
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema,
  institution: institutionSchema,
  department: departmentSchema,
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
