import type { facultyRow } from "../../users/types/member.types.js";
import { RowDataPacket } from "mysql2";

export type facultyRowLogin = Omit<facultyRow, "created_at"> & RowDataPacket;

export type loginFac = {
  facultyNumber: string;
  surname: string;
};
