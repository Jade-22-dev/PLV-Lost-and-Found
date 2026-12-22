import AppError from "../../utils/AppError.js";
import { signToken } from "../../utils/jwt.js";
import type { LoginFaculty } from "../users/schemas/faculty.schema.js";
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
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid ");

  const {
    user_id,
    user_role,
    first_name,
    last_name,
    email,
    department_id,
  } = credentials

  const token = signToken({
    id: user_id,
    role: user_role,
  });

  return {
    token,
    admin: {
      id: user_id,
      departmentId: department_id,
      firstName: first_name,
      lastName: last_name,
      email: email,
      role: user_role,
    },
  };
};

export const loginFaculty = async ({
  surname,
  facultyNumber,
}: LoginFaculty) => {
  const credentials = await Repository.loginFaculty({ surname, facultyNumber });

  if (!credentials)
    throw new AppError(400, "INVALID_CREDENTIALS", "Invalid credentials");

  const {
    user_id,
    user_role,
    first_name,
    last_name,
    email,
    staff_type,
    department_id,
    department_code,
  } = credentials

  const token = signToken({
    id: user_id,
    role: user_role,
  });

  return {
    token,
    faculty: {
      id: user_id,
      role: user_role,
      firstName: first_name,
      lastName: last_name,
      email: email,
      staffType: staff_type,
      departmentId: department_id,
      departmentCode: department_code,
    },
  };
};
