import { z } from "zod";
import { userSchema } from "./user.schema.js";

export const studentSchema = userSchema.extend({
  department: z.enum(["CEIT", "COED", "CABA", "CAS", "CPAG"], {
    message: "Please select a valid department",
  }),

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
}).strict();

export type StudentSchema = z.infer<typeof studentSchema>;
