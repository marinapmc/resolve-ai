import { Router } from "express";
import * as pedidos from "../controllers/pedidos.js";
import { autenticar, exigirTipo } from "../middlewares/autenticar.js";

const router = Router();

router.use(autenticar, exigirTipo("cliente"));

router.post("/", pedidos.criar);
router.get("/", pedidos.listar);
router.get("/:id", pedidos.detalhe);
router.patch("/:id/cancelar", pedidos.cancelar);
router.post("/:id/avaliacao", pedidos.avaliar);

export default router;
