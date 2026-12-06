import { RowDataPacket } from "mysql2";

export type userRow = RowDataPacket & {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: "ADMIN" | "FACULTY" | "STUDENT";
  departmentId: number;
  password_hash: string;
};

export type loginAd = {
  idNumber: string;
  email: string;
  password: string;
};
