import type { RowDataPacket } from "mysql2";
import type { StudentSchema } from "../schemas/student.schema.js";
import type { userRoles } from "../../auth/types/roles.type.js";

export type studentRegister = Omit<
  StudentSchema,
  "department" | "course" | "section"
> & {
  departmentId: number;
  courseId: number;
  sectionId: number;
  user_role: userRoles;
};

export type studentRow = RowDataPacket & {
  user_id: number;
  department_id: number;
  user_role: userRoles;
  first_name: string;
  last_name: string;
  email: string;
  created_at: string;
  student_number: string;
  course_id: number;
  section_id: number;
};