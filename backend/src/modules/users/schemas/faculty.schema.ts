import { z } from "zod";
import { userSchema } from "./user.schema.js";

export const facultySchema = userSchema
  .extend({
    facultyNumber: z.string().regex(/^FAC-\d{4}$/, "Invalid faculty number"),
    staffType: z.enum(["Academic", "Non-Academic"]),
  })
  .strict();

export const facultyLoginSchema = z.object({
  surname: userSchema.shape.surname,
  facultyNumber: facultySchema.shape.facultyNumber,
});
export type FacultySchema = z.infer<typeof facultySchema>;
export type LoginFaculty = z.infer<typeof facultyLoginSchema>