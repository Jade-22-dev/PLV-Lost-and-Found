import safeParse from "../../utils/safeParse.js";
import { loginAdminSchema } from "../admin/schemas/admin.schema.js";
import * as login from "./auth.service.js";
import { Request, Response } from "express";

export const loginAdmin = async (req: Request, res: Response) => {
  const data = safeParse(loginAdminSchema, req.body);

  const result = await login.loginAdmin({
    email: data.data.email,
    idNumber: data.data.idNumbers,
    password: data.data.passwords,
  });

  res.status(200).json({ data: result });
};
