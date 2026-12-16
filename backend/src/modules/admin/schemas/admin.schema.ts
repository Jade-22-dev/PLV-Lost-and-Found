import { z } from "zod";

const firstName = z
  .string()
  .trim()
  .min(2, "First name must be at least 2 characters")
  .max(20, "First name must be at most 20 characters");

const surname = z
  .string()
  .trim()
  .min(2, "Last name must be at least 2 characters")
  .max(20, "Last name must be at most 20 characters");

const idNumbers = z
  .string()
  .trim()
  .regex(/^ADMIN-\d{4}$/);

const department = z.enum(["CEIT", "COED", "CABA", "CAS", "CPAG"], {
  message: "Please select a valid department",
});
const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Invalid Email Address")
  .regex(/\@plv\.edu\.ph$/, "Email must be use @plv.edu.ph domain");

const passwords = z
  .string()
  .trim()
  .min(8, "Passwords must be at least 8 characters")
  .max(40, "Passwords must be at most 40 characters");

export const registerAdminSchema = z
  .object({
    firstName,
    surname,
    idNumbers,
    department,
    email,
    passwords,
  })
  .strict();

export const loginAdminSchema = z
  .object({
    email,
    idNumbers,
    passwords,
  })
  .strict();

export type registerAdminSchema = z.infer<typeof registerAdminSchema>;
export type loginAdminSchema = z.infer<typeof loginAdminSchema>;
