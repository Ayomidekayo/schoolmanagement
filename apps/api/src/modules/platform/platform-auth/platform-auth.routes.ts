import { Router } from "express";
import { platformLoginController } from "./platform-auth.controller.js";

const router = Router();

router.post("/login", platformLoginController);

export default router;
