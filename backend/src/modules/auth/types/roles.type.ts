export type userRoles = "ADMIN" | "FACULTY" | "STUDENT";

export type TokenPayload = {
  id: number;
  role: userRoles;
};
