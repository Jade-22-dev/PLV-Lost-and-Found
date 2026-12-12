import type { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../../config/db.js";
import type { studentRegister, studentRow } from "./types/member.types.js";
import { toStudent } from "./user.mapper.js";

export const findDepartmentsById = async (department: string) => {
  const [dep] = await pool.execute<RowDataPacket[]>(
    "SELECT department_id FROM departments WHERE department_code = ?",
    [department],
  );

  return dep[0]?.department_id ?? null;
};

export const findCourseById = async (departmentId: number, cour: string) => {
  const [course] = await pool.execute<RowDataPacket[]>(
    "SELECT course_id FROM courses WHERE department_id = ? AND course_code = ?",
    [departmentId, cour],
  );

  return course[0]?.course_id ?? null;
};

export const findSectionById = async (courseId: number, section: string) => {
  const [sec] = await pool.execute<RowDataPacket[]>(
    "SELECT section_id FROM sections WHERE course_id = ? AND section_name = ?",
    [courseId, section],
  );

  return sec[0]?.section_id ?? null;
};

const findById = async (userId: number) => {
  const [result] = await pool.execute<studentRow[]>(
    `SELECT 
    u.user_id, u.department_id, u.user_role, u.first_name, u.last_name, u.email, u.created_at, 
    s.student_number, s.course_id, s.section_id FROM users u 
    JOIN students s ON u.user_id = s.user_id WHERE u.user_id = ?`,
    [userId],
  );

  return result[0] ? toStudent(result[0]) : null;
};

export const createStudentRepository = async ({
  firstName,
  surname,
  idNumbers,
  email,
  departmentId,
  courseId,
  sectionId,
  user_role,
}: studentRegister) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Insert into Users
    const [userResult] = await connection.execute<ResultSetHeader>(
      "INSERT INTO users (department_id, user_role, first_name, last_name, email) VALUES (?, ?, ?, ?, ?)",
      [departmentId, user_role, firstName, surname, email],
    );

    const userId = userResult.insertId;

    // Insert into Student
    await connection.execute<ResultSetHeader>(
      "INSERT INTO students (user_id, student_number, course_id, section_id) VALUES (?, ?, ?, ?)",
      [userId, idNumbers, courseId, sectionId],
    );

    await connection.commit();
    return findById(userId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

