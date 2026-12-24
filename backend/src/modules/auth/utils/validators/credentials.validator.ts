import AppError from "../../../../utils/AppError.js";

const validateCredentials = <T>(credentials: T | null): T  => {
  if (!credentials)
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials");

  return credentials;
};
export default validateCredentials;
