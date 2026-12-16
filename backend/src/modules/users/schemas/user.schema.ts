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

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid Email Address")
    .regex(/\@plv\.edu\.ph$/, "Email must be user @plv.edu.ph domain"),

  department: z.enum(["CEIT", "COED", "CABA", "CAS", "CPAG"], {
    message: "Please select a valid department",
  }),
});

export type UserSchema = z.infer<typeof userSchema>;
