import jwt, { SignOptions } from "jsonwebtoken";
import type { TokenPayload } from "../modules/auth/types/roles.type.js";

export const JWT_SEC = process.env.JWT_SECRET;
const JWT_EXPIRES: SignOptions["expiresIn"] =
  (process.env.JWT_EXPIRES as SignOptions["expiresIn"]) || "15mins";

export const signToken = (payload: TokenPayload) => {
  if (!JWT_SEC) {
    throw new Error("JWT_SECRET is not defined");
  }

  return jwt.sign(payload, JWT_SEC, {
    algorithm: "HS256",
    subject: String(payload.id),
    expiresIn: JWT_EXPIRES,
  });
};
