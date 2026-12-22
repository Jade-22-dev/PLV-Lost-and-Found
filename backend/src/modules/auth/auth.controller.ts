import safeParse from "../../utils/safeParse.js";
import { loginAdminSchema } from "../admin/schemas/admin.schema.js";
import * as loginService from "./auth.service.js";
import { Request, Response } from "express";
import AppError from "../../utils/AppError.js";
import { facultyLogin } from "../users/schemas/faculty.schema.js";

export const login = (req: Request, res: Response) => {
  const { idNumbers, facultyNumber } = req.body ?? {};

  const identifier = idNumbers ?? facultyNumber;

  if (typeof identifier !== "string")
    throw new AppError(400, "INVALID_ID", "ID number is required");

  if (identifier.startsWith("ADMIN")) return loginAdmin(req, res);
  return loginFaculty(req, res);
};

const loginAdmin = async (req: Request, res: Response) => {
  const { data } = safeParse(loginAdminSchema, req.body);

  const result = await loginService.loginAdmin({
    email: data.email,
    idNumber: data.idNumbers,
    password: data.passwords,
  });

  res.status(200).json({ data: result });
};

const loginFaculty = async (req: Request, res: Response) => {
  const { data } = safeParse(facultyLogin, req.body);

  const result = await loginService.loginFaculty({
    surname: data.surname,
    facultyNumber: data.facultyNumber,
  });

  res.status(200).json({ data: result });
};
