import type { studentRow } from "./types/member.types.js";

export const toStudent = (row: studentRow) => ({
  id: row.user_id,
  role: row.user_role,
  firstName: row.first_name,
  lastName: row.last_name,
  email: row.email,
  createdAt: row.created_at,
  studentNumber: row.student_number,
  courseId: row.course_id,
  sectionId: row.section_id,
});
