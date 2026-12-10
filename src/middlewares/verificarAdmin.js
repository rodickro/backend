const verificarAdmin = (req, res, next) => {
    if (!req.user || Number(req.user.id_rol) !== 2) {
        return res.status(403).json({
            mensaje: 'Acceso denegado: se requieren permisos de administrador'
        });
    }

    next();
};

export default verificarAdmin;