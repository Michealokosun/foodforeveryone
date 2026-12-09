import assert from "node:assert/strict";
import test from "node:test";
import { addressSchema, signUpSchema } from "./auth.ts";

test("registration rejects mismatched passwords", () => {
  const result = signUpSchema.safeParse({
    name: "Ada Student",
    email: "ada@example.com",
    password: "student-password",
    confirmPassword: "different-password",
    phone: "+2348012345678",
    institution: "University of Benin",
    department: "Computer Science",
  });

  assert.equal(result.success, false);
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
