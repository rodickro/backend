import express from "express"
import pedidoController from "../controllers/pedido.controller.js";
import verificarToken from "../middlewares/verificarToken.js";

const router = express.Router();



router.put('/', pedidoController.generarPedidoController)

export default router;