import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";
import type { NextFunction, Request, Response } from "express";
import type { userRoles } from "../modules/auth/types/roles.type.js";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer "))
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required");

    const SECRET = process.env.JWT_SECRET;
    if (!SECRET) throw new Error("SECRET is not defined");

    const token = header.slice(7);

    const payload = jwt.verify(token, SECRET, {
      algorithms: ["HS256"],
    });

    if (typeof payload === "string")
      throw new AppError(401, "INVALID_TOKEN", "Invalid Token Payload");

    const validRole: userRoles[] = ["ADMIN", "FACULTY", "STUDENT"];

    if (
      typeof payload.id !== "number" ||
      !validRole.includes(payload.role as userRoles)
    ) {
      throw new AppError(401, "INVALID_TOKEN", "Invalid token payload");
    }

    req.user = {
      id: payload.id,
      role: payload.role as userRoles,
    };
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError)
      return next(new AppError(401, "TOKEN_EXPIRED", "Token has expired"));

    if (error instanceof jwt.JsonWebTokenError)
      return next(new AppError(401, "INVALID_TOKEN", "Invalid Token"));

    next(error);
  }
};
