import type { RowDataPacket } from "mysql2";
import type { userRoles } from "./roles.type.js";

export type facultyRowLogin = RowDataPacket & {
  user_id: number;
  user_role: userRoles;
  first_name: string;
  last_name: string;
  email: string;
  faculty_id: string;
  staff_type: string;
  department_id: number;
  department_code: string;
  department_name: string;
};