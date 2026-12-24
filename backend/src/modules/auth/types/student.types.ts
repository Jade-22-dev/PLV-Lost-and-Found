import { studentRow } from "../../users/types/member.types.js";

export type studentRowLogin = studentRow & {
  course_code: string,
  section_name: string,
  department_code:string,
  department_name:string
}