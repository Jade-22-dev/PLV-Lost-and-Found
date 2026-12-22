import pool from "../../config/db.js";
import type { facultyRowLogin, loginFac } from "../auth/types/faculty.type.js";
import type { loginAd, userRow } from "./types/admin.type.js";

export const login = async ({ idNumber, email }: loginAd) => {
  const [rows] = await pool.execute<userRow[]>(
    "SELECT u.user_id, u.user_role, u.first_name, u.last_name, u.email, u.department_id, a.id_number, a.password_hash FROM users u  JOIN admins a ON u.user_id = a.user_id WHERE a.id_number = ? AND u.email = ?",
    [idNumber, email],
  );
  return rows[0] ?? null;
};

export const loginFaculty = async ({facultyNumber, surname}: loginFac) => {
  const [rows] = await pool.execute<facultyRowLogin[]>(
    `SELECT u.user_id, u.user_role, u.first_name, u.last_name, u.email,
    f.faculty_id, f.staff_type, 
    d.department_id, d.department_code
    FROM users u
    JOIN faculties f ON u.user_id = f.user_id
    JOIN departments d ON d.department_id = u.department_id
   WHERE f.faculty_id = ? AND u.last_name = ? `,[facultyNumber, surname]
  );

  return rows[0] ?? null
};
