import type { facultyRow, studentRow } from "./types/member.types.js";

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

export const toFaculty = ({
  user_id,
  user_role,
  first_name,
  last_name,
  email,
  created_at,
  faculty_id,
  staff_type,
}: facultyRow) => {
  return {
    id: user_id,
    role: user_role,
    firstName: first_name,
    lastName: last_name,
    email: email,
    createdAt: created_at,
    facultyId: faculty_id,
    staffType: staff_type,
  };
};
