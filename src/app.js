import express from 'express';
import path from 'path';
import server from './server.js';
import router from './routes/routes.js';
import dotenv from 'dotenv';
import './database.js';

dotenv.config();

// Servir imágenes locales de la carpeta backend/uploads
server.app.use('/uploads', express.static(path.resolve('uploads')));

server.app.use('/ecommer', router);

const iniciarServidor = async () => {
    try {
        server.startServer();
    } catch (error) {
        console.error('Error starting server:', error);
    }
};

iniciarServidor();