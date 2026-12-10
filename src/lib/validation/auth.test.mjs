import assert from "node:assert/strict";
import test from "node:test";
import { addressSchema, profileSchema, signUpSchema } from "./auth.ts";

test("registration rejects mismatched passwords", () => {
  const result = signUpSchema.safeParse({
    name: "Ada Student",
    email: "ada@example.com",
    password: "student-password",
    confirmPassword: "different-password",
    phone: "08012345678",
  });

  assert.equal(result.success, false);
});

test("registration accepts an account without institution or department", () => {
  const result = signUpSchema.safeParse({
    name: "Ada Student",
    email: "ada@example.com",
    password: "student-password",
    confirmPassword: "student-password",
    phone: "08012345678",
  });

  assert.equal(result.success, true);
});

test("profile accepts blank institution and department", () => {
  const result = profileSchema.safeParse({
    name: "Ada Student",
    phone: "08012345678",
    institution: "",
    department: "",
  });

  assert.equal(result.success, true);
});

test("phone numbers must contain exactly 11 digits", () => {
  const validProfile = {
    name: "Ada Student",
    phone: "08012345678",
    institution: "",
    department: "",
  };

  assert.equal(profileSchema.safeParse(validProfile).success, true);
  assert.equal(profileSchema.safeParse({ ...validProfile, phone: "8012345678" }).success, false);
  assert.equal(profileSchema.safeParse({ ...validProfile, phone: "080123456789" }).success, false);
  assert.equal(profileSchema.safeParse({ ...validProfile, phone: "+2348012345678" }).success, false);
});

test("address validation accepts a complete delivery address", () => {
  const result = addressSchema.safeParse({
    addressLine1: "2 Campus Road",
    addressLine2: "",
    city: "Benin City",
    state: "Edo",
    postalCode: "",
    landmark: "",
    isDefault: true,
  });

  assert.equal(result.success, true);
});

test("address validation rejects incomplete required fields", () => {
  const result = addressSchema.safeParse({
    addressLine1: "Road",
    addressLine2: "",
    city: "",
    state: "Edo",
    postalCode: "",
    landmark: "",
    isDefault: true,
  });

  assert.equal(result.success, false);
});
