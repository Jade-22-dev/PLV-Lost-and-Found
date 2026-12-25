import AppError from "../../utils/AppError.js";
import { signToken } from "../../utils/jwt.js";
import type { LoginFaculty } from "../users/schemas/faculty.schema.js";
import { LoginStudent } from "../users/schemas/student.schema.js";
import * as Repository from "./auth.repository.js";
import type { loginAd } from "./types/admin.type.js";
import bcrypt from "bcrypt";
import validateCredentials from "./utils/validators/credentials.validator.js";

const SALT = 12;
const DUMMY_HASH = bcrypt.hashSync("dummy", SALT);

export const loginAdmin = async (data: loginAd) => {
  const credentials = await Repository.login(data);

  const hash = credentials?.password_hash ?? DUMMY_HASH;
  const isMatch = await bcrypt.compare(data.password, hash);

  if (!credentials || !isMatch)
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials");

  const {
    user_id,
    user_role,
    first_name,
    last_name,
    email,
    department_id,
    department_code,
    department_name,
    id_number,
  } = credentials;

  const token = signToken({
    id: user_id,
    role: user_role,
  });

  return {
    token,
    admin: {
      id: user_id,
      role: user_role,
      firstName: first_name,
      lastName: last_name,
      idNumber: id_number,
      email: email,
      profile: {
        department: {
          departmentId: department_id,
          departmentCode: department_code,
          departmentName: department_name,
        },
      },
    },
  };
};

export const loginFaculty = async ({
  surname,
  facultyNumber,
}: LoginFaculty) => {
  const credentials = validateCredentials(
    await Repository.loginFaculty({ surname, facultyNumber }),
  );

  const {
    user_id,
    user_role,
    first_name,
    last_name,
    faculty_id,
    email,
    staff_type,
    department_id,
    department_code,
    department_name,
  } = credentials;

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
      idNumber: faculty_id,
      email: email,
      profile: {
        staffType: staff_type,
        department: {
          departmentId: department_id,
          departmentCode: department_code,
          departmentName: department_name,
        },
      },
    },
  };
};

export const loginStudent = async ({ idNumbers, surname }: LoginStudent) => {
  const credentials = validateCredentials(
    await Repository.loginStudent({ idNumbers, surname }),
  );

  const {
    user_id,
    user_role,
    first_name,
    last_name,
    student_number,
    email,
    course_id,
    course_code,
    section_id,
    section_name,
    department_id,
    department_code,
    department_name,
  } = credentials;

  const token = signToken({
    id: user_id,
    role: user_role,
  });

  return {
    token,
    student: {
      id: user_id,
      role: user_role,
      firstName: first_name,
      lastName: last_name,
      idNumber: student_number,
      email: email,
      profile: {
        department: {
          departmentId: department_id,
          departmentCode: department_code,
          departmentName: department_name,
        },
        course: {
          courseId: course_id,
          courseCode: course_code,
        },
        section: {
          sectionId: section_id,
          sectionName: section_name,
        },
      },
    },
  };
};
