import { z } from "zod";

export const userSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(20, "First name must be at most 20 characters"),

  surname: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(20, "Last name must be at most 20 characters"),

  idNumbers: z
    .string()
    .trim()
    .min(7, "Id number must be at least 7 characters")
    .max(8, "Id number must be at most 8 characters"),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid Email Address")
    .max(255, "Email must be at most 255 characters"),

  department: z.enum(["CEIT", "COED", "CABA", "CAS", "CPAG"], {
    message: "Please select a valid department",
  }),
});

export type UserSchema = z.infer<typeof userSchema>;
