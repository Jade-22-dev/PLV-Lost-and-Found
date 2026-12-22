import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { StudentSchema, studentSchema } from "../../schemas/student.schema.js";

const validStudent: StudentSchema = {
  firstName: "Juan",
  surname: "Luna",
  idNumbers: "26-0101",
  email: "juan.luna@plv.edu.ph",
  department: "CEIT",
  course: "BSIT",
  section: "2-1",
};

const validateStudent = (data: unknown) => studentSchema.safeParse(data);

// Unit test suite: validates student registration schema.
describe("Student registration validation", () => {
  it("accepts valid registration input", () => {
    const result = validateStudent(validStudent);

    assert.equal(result.success, true);
  });

  it("normalizes email to lowercase", () => {
    const result = validateStudent({
      ...validStudent,
      email: "juan.luna@PLV.EDU.PH",
    });

    assert.equal(result.success, true);

    if (result.success) {
      assert.equal(result.data.email, "juan.luna@plv.edu.ph");
    }
  });

  // Unit test: validates student number formats.
  describe("idNumbers validation", () => {
    it("rejects invalid idNumbers format", () => {
      const result = validateStudent({
        ...validStudent,
        idNumbers: "AB-1234",
      });

      assert.equal(result.success, false);
    });

    it("rejects empty idNumbers", () => {
      const result = validateStudent({
        ...validStudent,
        idNumbers: "",
      });

      assert.equal(result.success, false);
    });
  });

  // Unit test: validates PLV email addresses.
  describe("email validation", () => {
    it("rejects invalid email domain", () => {
      const result = validateStudent({
        ...validStudent,
        email: "juan.luna@gmail.com",
      });

      assert.equal(result.success, false);
    });

    it("rejects invalid email format", () => {
      const result = validateStudent({
        ...validStudent,
        email: "juan.luna",
      });

      assert.equal(result.success, false);
    });
  });

  // Unit test: validates department selection.
  describe("department validation", () => {
    it("rejects an invalid department", () => {
      const result = validateStudent({
        ...validStudent,
        department: "UNKNOWN",
      });

      assert.equal(result.success, false);
    });
  });

  // Unit test: validates required student fields.
  describe("required fields validation", () => {
    it("rejects missing firstName", () => {
      const student = { ...validStudent };
      delete (student as Partial<typeof student>).firstName;
      const result = validateStudent(student);

      assert.equal(result.success, false);
    });

    it("rejects missing surname", () => {
      const student = { ...validStudent };
      delete (student as Partial<typeof student>).surname;

      const result = validateStudent(student);

      assert.equal(result.success, false);
    });

    it("rejects missing email", () => {
      const student = { ...validStudent };
      delete (student as Partial<typeof student>).email;

      const result = validateStudent(student);

      assert.equal(result.success, false);
    });
  });
});
