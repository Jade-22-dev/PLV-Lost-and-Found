import type { Request, Response } from "express";
import safeParse from "../../utils/safeParse.js";
import { studentSchema } from "./schemas/student.schema.js";
import * as memberService from "./user.service.js";

export const registerStudent = async (req: Request, res: Response) => {
  const { data } = safeParse(studentSchema, req.body);

  const result = await memberService.studentService(data);

  res.status(201).json({ data: result });
};
