import { RowDataPacket } from "mysql2";
import { userRoles } from "./roles.type.js";

export type userRow = RowDataPacket & {
  user_id: number;
  role: userRoles;  
  first_name: string;
  last_name: string;
  email: string;
  department_id: number;
  department_code: string;
  department_name: string;
  id_number: string;
  password_hash: string;
};

export type loginAd = {
  idNumber: string;
  email: string;
  password: string;
};
