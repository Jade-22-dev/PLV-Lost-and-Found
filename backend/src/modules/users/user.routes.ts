import { Router } from "express";
import * as userController from "./user.controller.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import roles from "../../constants/userRoles.js";

const router = Router();

// ONLY admin can create a users
router.post(
  "/students/register",
  authenticate,
  authorize(roles.ADMIN),
  userController.registerStudent,
);

router.post(
  "/faculties/register",
  authenticate,
  authorize(roles.ADMIN),
  userController.registerFaculty,
);

export default router;