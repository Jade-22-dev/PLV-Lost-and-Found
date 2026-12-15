import { z } from "zod";
import { userSchema } from "./user.schema.js";

export const facultySchema = userSchema
  .extend({
    facultyNumber: z.string().regex(/^FAC-\d{4}$/, "Invalid faculty number"),
    staffType: z.enum(["Academic", "Non-Academic"]),
  })
  .strict();

export type FacultySchema = z.infer<typeof facultySchema>;
