import pool from "../../config/db.js";
import type { facultyRowLogin } from "../auth/types/faculty.type.js";
import type { loginAd, userRow } from "./types/admin.type.js";
import { studentRowLogin } from "./types/student.types.js";
import type { LoginFaculty } from "../users/schemas/faculty.schema.js";
import { LoginStudent } from "../users/schemas/student.schema.js";

export const login = async ({ idNumber, email }: loginAd) => {
  const [rows] = await pool.execute<userRow[]>(
    `SELECT 
    u.user_id, u.user_role, u.first_name, u.last_name, u.email,
    d.department_id , d.department_code, d.department_name,
    a.id_number, a.password_hash
    FROM users u
      JOIN admins a 
        ON u.user_id = a.user_id 
      JOIN departments d 
        ON u.department_id = d.department_id
    WHERE a.id_number = ? AND u.email = ?`,
    [idNumber, email],
  );
  return rows[0] ?? null;
};

export const loginFaculty = async ({
  facultyNumber,
  surname,
}: LoginFaculty) => {
  const [rows] = await pool.execute<facultyRowLogin[]>(
    `SELECT 
  u.user_id, u.user_role, u.first_name, u.last_name, u.email,
  f.faculty_id, f.staff_type, 
  d.department_id, d.department_code, d.department_name
  FROM users u
    JOIN faculties f 
      ON u.user_id = f.user_id
    JOIN departments d 
      ON d.department_id = u.department_id
  WHERE f.faculty_id = ? AND u.last_name = ? `,
    [facultyNumber, surname],
  );

  return rows[0] ?? null;
};

export const loginStudent = async ({ idNumbers, surname }: LoginStudent) => {
  const [result] = await pool.execute<studentRowLogin[]>(
  `SELECT 
  u.user_id,
  u.first_name, u.last_name, u.user_role,
  c.course_id, c.course_code, 
  sec.section_id, sec.section_name,
  s.student_number, 
  d.department_id, d.department_name, d.department_code,
  u.email
  FROM users u 
    JOIN students s 
      ON u.user_id = s.user_id
    JOIN departments d 
      ON d.department_id = u.department_id
    JOIN courses c 
      ON c.course_id = s.course_id
    JOIN sections sec 
      ON sec.section_id = s.section_id 
  WHERE s.student_number = ? AND u.last_name = ?`,
    [idNumbers, surname],
  );

  return result[0] ?? null;
};
