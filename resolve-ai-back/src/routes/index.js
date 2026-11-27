import { Router } from "express";
import auth from "./auth.js";
import catalogo from "./catalogo.js";
import pedidos from "./pedidos.js";
import prestador from "./prestador.js";

const router = Router();

// Rota de verificação: GET /api/health
router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

router.use("/auth", auth);
router.use("/", catalogo);
router.use("/pedidos", pedidos);
router.use("/prestador", prestador);

export default router;
