import { Router } from "express";
import * as geo from "../controllers/geo.js";

const router = Router();

router.get("/cidades", geo.cidades);
router.get("/coordenadas", geo.coordenadas);
router.get("/reverso", geo.reverso);

export default router;
