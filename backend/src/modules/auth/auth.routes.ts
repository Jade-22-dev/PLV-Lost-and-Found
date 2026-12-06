import { Router } from "express";
import * as authController from "./auth.controller.js";

const router = Router();

router.post("/login", authController.loginAdmin);

export default router;
