import { Router } from "express";
import * as catalogo from "../controllers/catalogo.js";
import * as profissionais from "../controllers/profissionais.js";

const router = Router();

router.get("/categorias", catalogo.listarCategorias);
router.get("/categorias/sugestoes", catalogo.sugestoes);
router.get("/pagamento/config", catalogo.configPagamento);

router.get("/profissionais", catalogo.buscarProfissionais);
router.get("/profissionais/destaques", catalogo.destaques); // antes de /:id
router.get("/profissionais/:id", profissionais.detalhe);
router.get("/profissionais/:id/avaliacoes", profissionais.avaliacoes);
router.get("/profissionais/:id/horarios", profissionais.horarios);

export default router;
