import { z } from "zod";
import { userSchema } from "./user.schema.js";

export const facultySchema = userSchema
  .extend({
    staffType: z.enum(["Academic", "Non-Academic"]),
  })
  .strict();

export type FacultySchema = z.infer<typeof facultySchema>;
