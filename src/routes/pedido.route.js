
import express from "express";
import pedidoController from "../controllers/pedido.controller.js";
import verificarToken from "../middlewares/verificarToken.js";

const router = express.Router();

// Registrar un pedido
router.put("/", pedidoController.generarPedidoController);

// Consultar el historial de pedidos del cliente autenticado
router.get(
    "/mis-pedidos",
    verificarToken,
    pedidoController.consultarPedidosClienteController
);

export default router;
