import type { TokenPayload } from "../modules/auth/types/roles.type.ts";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export {};
