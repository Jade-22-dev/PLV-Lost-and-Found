import express from "express";
import errorHandler from "./middlewares/errorhandler.js";
import adminAuthRoute from "./modules/admin/admin.routes.js";
import authRouter from "./modules/auth/auth.routes.js";
import notFound from "./middlewares/notFound.js";
import userRouter from "./modules/users/user.routes.js";

const app = express();

app.use(express.json());
app.use("/api/v1/admin", adminAuthRoute);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/member", userRouter)

app.use(notFound);
app.use(errorHandler);

export default app;
