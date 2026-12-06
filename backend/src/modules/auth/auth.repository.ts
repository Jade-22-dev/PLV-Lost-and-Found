import pool from "../../config/db.js";
import type { loginAd, userRow } from "./types/admin.type.js";

export const login = async ({ idNumber, email }: loginAd) => {
  const [rows] = await pool.execute<userRow[]>(
    "SELECT u.user_id, u.user_role, u.first_name, u.last_name, u.email, u.department_id, a.id_number, a.password_hash FROM users u  JOIN admins a ON u.user_id = a.user_id WHERE a.id_number = ? AND u.email = ?",
    [idNumber, email],
  );
  return rows[0] ?? null;
};
