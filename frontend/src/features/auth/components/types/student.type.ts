export interface StudentFacultySignInFormValues {
  surname: string;
  schoolId: string;
  errors: string;
}

export interface StudentFaculty {
  role: "STUDENT";
}

export interface LoginStudentFacultyResponse {
  token: string;
  student?: StudentFaculty;
}
