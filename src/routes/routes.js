import express from 'express';
import principalRoute from './principal.route.js';
import LoginRoute from './Login.route.js';
import RegisterRoute from './register.route.js';
import detailsRoute from './details.route.js';
import carritoRoute from './carrito.route.js';
import pedidoRoute from './pedido.route.js';
import direccionRoute from './direccion.route.js';
import pagoRoute from '../routes/pago.route.js';
import adminRoute from './admin.route.js';

const router = express.Router();

router.use('/principal', principalRoute);
router.use('/login', LoginRoute);
router.use('/register', RegisterRoute);
router.use('/details', detailsRoute);
router.use('/carrito', carritoRoute);
router.use('/pedido', pedidoRoute);
router.use('/direccion', direccionRoute);
router.use('/pago', pagoRoute);
router.use('/admin', adminRoute);

export default router;