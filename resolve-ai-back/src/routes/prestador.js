import { Router } from "express";
import * as prestador from "../controllers/prestador.js";
import { autenticar, exigirTipo } from "../middlewares/autenticar.js";

const router = Router();

router.use(autenticar, exigirTipo("prestador"));

router.get("/painel", prestador.painel);
router.patch("/disponibilidade", prestador.disponibilidade);
router.get("/agenda", prestador.agenda);
router.get("/chamados", prestador.listarChamados);
router.get("/chamados/:id", prestador.detalheChamado);
router.post("/chamados/:id/aceitar", prestador.aceitar);
router.post("/chamados/:id/recusar", prestador.recusar);
router.post("/chamados/:id/concluir", prestador.concluir);

export default router;
