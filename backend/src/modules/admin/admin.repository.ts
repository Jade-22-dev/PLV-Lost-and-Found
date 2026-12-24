import type {
  allowedAdminNumberRow,
  adminRow,
  departmentRow,
} from "./types/admin.type.js";
import type { createAdminData } from "./types/admin.type.js";
import pool from "../../config/db.js";
import { ResultSetHeader } from "mysql2";
import AppError from "../../utils/AppError.js";

const toAdmin = (row: adminRow) => ({
  id: row.user_id,
  role: row.user_role,
  firstName: row.first_name,
  lastName: row.last_name,
  email: row.email,
  createdAt: row.created_at,
});

//Verify the admin id if exist
export const checkAndVerifyAdminNumbers = async (
  idNumbers: string,
  bool: boolean,
) => {
  const [rows] = await pool.execute<allowedAdminNumberRow[]>(
    "SELECT admin_number, is_registered FROM allowed_admin_numbers WHERE admin_number = ? AND is_registered = ?",
    [idNumbers, bool],
  );
  return rows[0] ?? null;
};

// Get the Id of department
export const findDepartmentsById = async (department: string) => {
  const [dep] = await pool.execute<departmentRow[]>(
    "SELECT department_id FROM departments WHERE department_code = ? ",
    [department],
  );

  return dep[0]?.department_id ?? null;
};

//Get the inserted admin
export const findByid = async (userId: number) => {
  const [result] = await pool.execute<adminRow[]>(
    "SELECT * FROM users WHERE user_id = ?",
    [userId],
  );

  return result[0] ? toAdmin(result[0]) : null;
};

export const create = async ({
  departmentId,
  user_role,
  firstName,
  surname,
  email,
  passwords,
  idNumbers,
}: createAdminData) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    // Claim the admin number first, atomically
    const [claim] = await connection.execute<ResultSetHeader>(
      "UPDATE allowed_admin_numbers SET is_registered = true WHERE admin_number = ? AND is_registered = false", [idNumbers]
    );

    if(claim.affectedRows !== 1 ) throw new AppError(
      400,
      "INVALID_ADMIN_NUMBER",
      "INvalid or already registered admin number."
    );
    // Insert into users
    const [userResult] = await connection.execute<ResultSetHeader>(
      "INSERT INTO users (department_id, user_role, first_name, last_name, email) VALUES(?, ?, ?, ?, ?)",
      [departmentId, user_role, firstName, surname, email],
    );
    const userId = userResult.insertId;

    // Insert into admin
    await connection.execute<ResultSetHeader>(
      "INSERT INTO admins (user_id, id_number, password_hash) VALUES(?, ?, ?)",
      [userId, idNumbers, passwords],
    );
    // Update the allowed admin
    await connection.execute<ResultSetHeader>(
      "UPDATE allowed_admin_numbers SET is_registered = true WHERE admin_number = ?",
      [idNumbers],
    );

    await connection.commit();
    return findByid(userId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
