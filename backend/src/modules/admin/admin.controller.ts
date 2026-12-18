import { Response, Request } from "express";
import * as AdminSchema from "./schemas/admin.schema.js";
import safeParse from "../../utils/safeParse.js";
import * as AdminService from "./admin.service.js";
import AppError from "../../utils/AppError.js";

export const registerAdmin = async (req: Request, res: Response) => {
  const data = safeParse(AdminSchema.registerAdminSchema, req.body);

  const result = await AdminService.registerAd(data.data);

  res.status(201).json({ data: result });
};

export const me = async (req: Request, res: Response) => {
  const userId = req.user?.id;

  if (!userId)
    throw new AppError(401, "UNAUTHORIZE", "Authentication is required");

  const result = await AdminService.me(userId);

  res.status(200).json({ data: result });
};
