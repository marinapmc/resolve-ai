import { Router } from "express";
import * as auth from "../controllers/auth.js";
import { autenticar } from "../middlewares/autenticar.js";

const router = Router();

router.post("/cadastro", auth.cadastrar);
router.post("/login", auth.login);
router.get("/me", autenticar, auth.eu);

export default router;
