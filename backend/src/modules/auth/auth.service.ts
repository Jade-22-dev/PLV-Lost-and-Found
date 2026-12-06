import AppError from "../../utils/AppError.js";
import { signToken } from "../../utils/jwt.js";
import * as Repository from "./auth.repository.js";
import type { loginAd } from "./types/admin.type.js";
import bcrypt from "bcrypt";

const SALT = 12;
const DUMMY_HASH = bcrypt.hashSync("dummy", SALT);

export const loginAdmin = async (data: loginAd) => {
  const credentials = await Repository.login(data);

  const hash = credentials?.password_hash ?? DUMMY_HASH;
  const isMatch = await bcrypt.compare(data.password, hash);

  if (!credentials || !isMatch)
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials.");

  const token = signToken({
    id: credentials.user_id,
    role: credentials.user_role,
  });

  return {
    token,
    admin: {
      id: credentials.user_id,
      department: credentials.department_id,
      first_name: credentials.first_name,
      last_name: credentials.last_name,
      email: credentials.email,
      role: credentials.user_role,
    },
  };
};
