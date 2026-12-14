import { z } from "zod";
import { userSchema } from "./user.schema.js";

export const facultySchema = userSchema.extend({
  department: z.enum(["CEIT", "COED", "CABA", "CAS", "CPAG"], {
    message: "Please select a valid department",
  }),
}).strict();

export type FacultySchema = z.infer<typeof facultySchema>;
