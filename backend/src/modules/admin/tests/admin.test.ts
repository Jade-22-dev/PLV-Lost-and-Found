import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  loginAdminSchema,
  registerAdminSchema,
} from "../../../schemas/admin.schema.js";
import safeParse from "../../../utils/safeParse.js";
import AppError from "../../../utils/AppError.js";

const validRegistration = {
  firstName: "Juan",
  surname: "Dela Cruz",
  idNumbers: "ADMIN-0001",
  department: "CEIT",
  email: "Juan.DelaCruz@Example.com",
  passwords: "StrongPass123",
};

//ADMIN register
describe("Admin registration validation", () => {
  it("accepts valid registration input", () => {
    const result = registerAdminSchema.safeParse(validRegistration);

    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.email, "juan.delacruz@example.com");
      assert.equal(result.data.department, "CEIT");
    }
  });

  it("rejects an invalid department", () => {
    const result = registerAdminSchema.safeParse({
      ...validRegistration,
      department: "UNKNOWN",
    });

    assert.equal(result.success, false);
  });

  it("rejects missing required fields", () => {
    const result = registerAdminSchema.safeParse({
      firstName: "Juan",
    });

    assert.equal(result.success, false);
  });

  it("rejects invalid email addresses", () => {
    const result = registerAdminSchema.safeParse({
      ...validRegistration,
      email: "not-an-email",
    });

    assert.equal(result.success, false);
  });

  it("rejects passwords shorter than 8 characters", () => {
    const result = registerAdminSchema.safeParse({
      ...validRegistration,
      passwords: "1234567",
    });

    assert.equal(result.success, false);
  });

  it("accepts passwords exactly 8 characters", () => {
    const result = registerAdminSchema.safeParse({
      ...validRegistration,
      passwords: "12345678",
    });

    assert.equal(result.success, true);
  });

  it("rejects names shorter than 2 characters", () => {
    const result = registerAdminSchema.safeParse({
      ...validRegistration,
      firstName: "J",
    });

    assert.equal(result.success, false);
  });

  it("rejects admin numbers longer than 11 characters", () => {
    const result = registerAdminSchema.safeParse({
      ...validRegistration,
      idNumbers: "ADMIN-000001",
    });

    assert.equal(result.success, false);
  });
});

// ADMIN login
describe("Admin login validation", () => {
  it("accepts valid login credentials", () => {
    const result = loginAdminSchema.safeParse({
      email: "Admin@Example.com",
      idNumbers: "ADMIN-0001",
      passwords: "StrongPass123",
    });

    assert.equal(result.success, true);
  });

  it("rejects login input with missing credentials", () => {
    const result = loginAdminSchema.safeParse({
      email: "admin@example.com",
    });

    assert.equal(result.success, false);
  });
});


// SafeParse
describe("safeParse", () => {
  it("throws a 400 validation AppError for invalid input", () => {
    assert.throws(
      () => safeParse(registerAdminSchema, {}),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 400);
        assert.equal(error.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });
});
