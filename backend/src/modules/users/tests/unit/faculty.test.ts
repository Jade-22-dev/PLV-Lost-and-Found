import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FacultySchema, facultySchema } from "../../schemas/faculty.schema.js";

const validFaculty: FacultySchema = {
  firstName: "Maria",
  surname: "Santos",
  email: "maria.santos@plv.edu.ph",
  department: "CEIT",
  facultyNumber: "FAC-0001",
  staffType: "Academic",
};

const validateFaculty = (data: unknown) => facultySchema.safeParse(data);

// Unit test suite: validates faculty registration schema.
describe("Faculty registration validation", () => {
  it("accepts valid registration input", () => {
    const result = validateFaculty(validFaculty);

    assert.equal(result.success, true);
  });

  it("normalizes email to lowercase", () => {
    const result = validateFaculty({
      ...validFaculty,
      email: "MARIA.SANTOS@PLV.EDU.PH",
    });

    assert.equal(result.success, true);

    if (result.success) {
      assert.equal(result.data.email, "maria.santos@plv.edu.ph");
    }
  });

  // Unit test: validates faculty number formats.
  describe("facultyNumber validation", () => {
    it("rejects invalid facultyNumber format", () => {
      const result = validateFaculty({
        ...validFaculty,
        facultyNumber: "F-0001",
      });

      assert.equal(result.success, false);
    });

    it("rejects empty facultyNumber", () => {
      const result = validateFaculty({
        ...validFaculty,
        facultyNumber: "",
      });

      assert.equal(result.success, false);
    });
  });

  // Unit test: validates faculty staff types.
  describe("staffType validation", () => {
    it("rejects an invalid staffType", () => {
      const result = validateFaculty({
        ...validFaculty,
        staffType: "Contractual",
      });

      assert.equal(result.success, false);
    });
  });

  // Unit test: validates department selection.
  describe("department validation", () => {
    it("rejects an invalid department", () => {
      const result = validateFaculty({
        ...validFaculty,
        department: "UNKNOWN",
      });

      assert.equal(result.success, false);
    });
  });

  // Unit test: validates PLV email addresses.
  describe("email validation", () => {
    it("rejects invalid email domain", () => {
      const result = validateFaculty({
        ...validFaculty,
        email: "maria.santos@gmail.com",
      });

      assert.equal(result.success, false);
    });

    it("rejects invalid email format", () => {
      const result = validateFaculty({
        ...validFaculty,
        email: "maria.santos",
      });

      assert.equal(result.success, false);
    });
  });

  // Unit test: validates required faculty fields.
  describe("required fields validation", () => {
    it("rejects missing firstName", () => {
      const faculty = { ...validFaculty };
      delete (faculty as Partial<typeof faculty>).firstName;
      
      const result = validateFaculty(faculty);

      assert.equal(result.success, false);
    });

    it("rejects missing surname", () => {
      const faculty = { ...validFaculty };
      delete (faculty as Partial<typeof faculty>).surname;

      const result = validateFaculty(faculty);

      assert.equal(result.success, false);
    });

    it("rejects missing email", () => {
      const faculty = { ...validFaculty };
      delete (faculty as Partial<typeof faculty>).email;

      const result = validateFaculty(faculty);

      assert.equal(result.success, false);
    });
  });
});
