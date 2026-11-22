import express from 'express';
import pagoController from '../controllers/pago.controller.js';

const router = express.Router();


router.put('/', pagoController.generarPago);


export default router;
