import bcrypt from "bcrypt";
import type { registerAdminSchema } from "./schemas/admin.schema.js";
import * as adminRepository from "./admin.repository.js";
import AppError from "../../utils/AppError.js";
import { departmentIdValidatior } from "../../utils/validators/department.validator.js";
const SALT_ROUNDS = 12;
const user_role = "ADMIN";

export const registerAd = async (data: registerAdminSchema) => {
  const adminId = await adminRepository.checkAndVerifyAdminNumbers(
    data.idNumbers,
    false,
  );
  const departmentId = departmentIdValidatior(
    await adminRepository.findDepartmentsById(data.department),
  );

  if (!adminId)
    throw new AppError(
      400,
      "INVALID_ADMIN_NUMBER",
      "Invalid or already registered admin number.",
    );

  const passwordsHash = await bcrypt.hash(data.passwords, SALT_ROUNDS);

  const result = await adminRepository.create({
    firstName: data.firstName,
    surname: data.surname,
    idNumbers: data.idNumbers,
    email: data.email,
    departmentId,
    user_role,
    passwords: passwordsHash,
  });

  return result;
};

export const me = async (userId: number) => {
  const result = await adminRepository.findByid(userId);

  if (!result) throw new AppError(404, "ADMIN_NOT_FOUND", "Admin not found");

  return result;
};
