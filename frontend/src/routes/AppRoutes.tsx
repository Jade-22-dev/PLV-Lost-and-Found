import { createBrowserRouter, RouterProvider } from "react-router";

import StudentFacultyLogin from "../features/auth/pages/StudentFacultyLogin";
import MemberDashboard from "../features/student/pages/StudentDashboard";
import NotFound from "../features/auth/pages/NotFound";

const router = createBrowserRouter([
  {
    path: "/",
    element: <StudentFacultyLogin />,
  },
  {
    path: "/login",
    element: <StudentFacultyLogin />,
  },
  {
    path: "/member",
    element: <MemberDashboard />,
  },
  {
    path: "*",
    element: <NotFound/>
  },
]);

export const AppRoutes = () => {
  return <RouterProvider router={router} />;
};
