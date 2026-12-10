import express from 'express';
import verificarToken from '../middlewares/verificarToken.js';
import verificarAdmin from '../middlewares/verificarAdmin.js';
import adminController from '../controllers/admin.controller.js';

const router = express.Router();

// 1. Verifica que el token sea válido (llena req.user)
// 2. Verifica que req.user.id_rol === 2
router.use(verificarToken, verificarAdmin);

router.get('/dashboard', adminController.getDashboard);

router.get('/clientes', adminController.getClientes);
router.put('/clientes/:id', adminController.updateCliente);
router.delete('/clientes/:id', adminController.deleteCliente);

router.get('/productos', adminController.getProductosAdmin);
router.put('/productos/:id', adminController.updateProducto);

router.get('/promociones', adminController.getPromociones);
router.post('/promociones', adminController.createPromocion);

export default router;