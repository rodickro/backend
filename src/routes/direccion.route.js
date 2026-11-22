import express from "express"
import direccionController from "../controllers/direccion.controller.js"
import verificarToken from "../middlewares/verificarToken.js";

const router = express.Router();


router.get("/", verificarToken, direccionController.mostrarDirecciones);
router.put("/", verificarToken, direccionController.InsertDirecciones);

export default router;