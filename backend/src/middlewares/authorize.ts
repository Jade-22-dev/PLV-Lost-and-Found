import type { NextFunction, Request, Response } from "express";
import { userRoles } from "../modules/auth/types/roles.type.js";
import AppError from "../utils/AppError.js";

export const authorize = (...role: userRoles[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !role.includes(req.user.role)) {
      return next(new AppError(403, "FORBIDDEN", "Access denied"));
    }

    next();
  };
};
