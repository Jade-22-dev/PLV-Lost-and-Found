import AppError from "../AppError.js";

export const departmentIdValidatior = (departmentId: number | null) => {
  if (!departmentId)
    throw new AppError(400, "INVALID_DEPARTMENT", "Department ID not found");

  return departmentId
};
