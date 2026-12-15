import AppError from "../../utils/AppError.js";
import { departmentIdValidatior } from "../../utils/validators/department.validator.js";
import { FacultySchema } from "./schemas/faculty.schema.js";
import type { StudentSchema } from "./schemas/student.schema.js";
import * as memberRepository from "./user.repository.js";

export const studentService = async (data: StudentSchema) => {
  const departmentId = departmentIdValidatior(
    await memberRepository.findDepartmentsById(data.department),
  );

  const courseId = await memberRepository.findCourseById(
    departmentId,
    data.course,
  );

  if (!courseId)
    throw new AppError(400, "INVALID_COURSE_CODE", "Invalid course code");

  const sectionId = await memberRepository.findSectionById(
    courseId,
    data.section,
  );

  if (!sectionId) throw new AppError(400, "INVALID_SECTION", "Invalid Section");

  const result = await memberRepository.createStudentRepository({
    firstName: data.firstName,
    surname: data.surname,
    idNumbers: data.idNumbers,
    email: data.email,
    departmentId,
    courseId,
    sectionId,
    user_role: "STUDENT",
  });

  return result;
};

export const facultyService = async (data: FacultySchema) => {
  const departmentId = departmentIdValidatior(
    await memberRepository.findDepartmentsById(data.department),
  );

  const result = memberRepository.createFacultyRepository({
    firstName: data.firstName,
    surname: data.surname,
    facultyNumber: data.facultyNumber,
    email: data.email,
    departmentId,
    staffType: data.staffType,
    role: "FACULTY",
  });

  return result;
};
