import database from '../database.js';
import queryUsers from '../sql/users.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();

const loginController = async (req, res) => {
    const { correo, contraseña } = req.body;

    try {
        const [correos] = await database.promise().query(
            'SELECT * FROM cliente WHERE correo = ?',
            [correo]
        );

        if (correos.length === 0) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        const usuario = correos[0];

        const passwordMatch = await bcrypt.compare(
            contraseña,
            usuario.contrasenia
        );

        if (!passwordMatch) {
            return res.status(401).json({
                mensaje: 'Contraseña incorrecta'
            });
        }

        // Generar token JWT incluyendo id_rol
        const token = jwt.sign(
            {
                id_cliente: usuario.id_cliente,
                id_rol: usuario.id_rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '2h'
            }
        );

        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            token: token,
            usuario: {
                id_cliente: usuario.id_cliente,
                nombres: usuario.nombres,
                apellidos: usuario.apellidos,
                correo: usuario.correo,
                id_rol: usuario.id_rol
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: 'Error del servidor'
        });
    }
};

const registerController = async (req, res) => {
    const { nombres, apellidos, dni, telefono, correo, contraseña } = req.body;

    try {
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = await bcrypt.hash(contraseña, salt);

        const [resultado] = await database.promise().query(
            queryUsers.insertClient,
            [nombres, apellidos, dni, telefono, correo, hashedPassword]
        );

        res.status(201).json({
            message: 'Cliente registrado correctamente',
            resultad: resultado
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};

export default {
    loginController,
    registerController
};