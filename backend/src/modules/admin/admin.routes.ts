import { Router } from "express";
import * as adminController from "./admin.controller.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import USER_ROLE from "../../constants/userRoles.js";

const router = Router();

router.post("/register", adminController.registerAdmin);
router.get("/me", authenticate, authorize(USER_ROLE.ADMIN), adminController.me);

export default router;
