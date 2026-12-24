import { z } from "zod";
import { userSchema } from "./user.schema.js";

export const studentSchema = userSchema
  .extend({
    idNumbers: z
      .string()
      .trim()
      .regex(/^\d{2}-\d{4}$/, "Invalid student number (12-1234)"),

    course: z.enum(
      [
        "BSA",
        "BSBA-HRM",
        "BSBA-FM",
        "BSBA-MM",
        "BECEd",
        "BSEd-English",
        "BSEd-Filipino",
        "BSEd-Math",
        "BSEd-Science",
        "BSEd-SS",
        "BSIT",
        "BSEE",
        "BSCE",
        "BS Psychology",
        "BA Communication",
        "BSSW",
        "BPA",
      ],
      {
        message: "Please select a valid course/program",
      },
    ),

    section: z
      .string()
      .trim()
      .min(3, "Section must be at least 3 characters")
      .max(4, "Section must be at most 4 characters"),
  })
  .strict();

export const loginStudentSchema = z.object({
  surname: userSchema.shape.surname,
  idNumbers: studentSchema.shape.idNumbers,
});

export type StudentSchema = z.infer<typeof studentSchema>;
export type LoginStudent = z.infer<typeof loginStudentSchema>
