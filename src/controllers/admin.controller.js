
import database from '../database.js';
import queryAdmin from '../sql/admin.js';

const getDashboard = async (req, res) => {
    try {
        const [[resumen]] = await database.promise().query(queryAdmin.resumenVentas);
        const [rankingCompradores] = await database.promise().query(queryAdmin.rankingCompradores);
        const [productosMasVendidos] = await database.promise().query(queryAdmin.productosMasVendidos);

        return res.status(200).json({
            resumen,
            rankingCompradores,
            productosMasVendidos
        });
    } catch (error) {
        console.error('Error en getDashboard:', error);
        return res.status(500).json({
            mensaje: 'Error al obtener datos del dashboard'
        });
    }
};

const getClientes = async (req, res) => {
    try {
        const [clientes] = await database.promise().query(queryAdmin.listarClientes);
        return res.status(200).json(clientes);
    } catch (error) {
        console.error('Error en getClientes:', error);
        return res.status(500).json({
            mensaje: 'Error al listar clientes'
        });
    }
};

const updateCliente = async (req, res) => {
    const { id } = req.params;
    const { nombres, apellidos, telefono, correo } = req.body;

    try {
        await database.promise().query(queryAdmin.actualizarCliente, [
            nombres,
            apellidos,
            telefono,
            correo,
            id
        ]);

        return res.status(200).json({
            mensaje: 'Cliente actualizado correctamente'
        });
    } catch (error) {
        console.error('Error en updateCliente:', error);
        return res.status(500).json({
            mensaje: 'Error al actualizar cliente',
            error: error.message
        });
    }
};

const deleteCliente = async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await database.promise().query(queryAdmin.eliminarCliente, [id]);

        if (result.affectedRows === 0) {
            return res.status(400).json({
                mensaje: 'No se pudo eliminar (puede ser administrador o no existir)'
            });
        }

        return res.status(200).json({
            mensaje: 'Cliente eliminado correctamente'
        });
    } catch (error) {
        console.error('Error en deleteCliente:', error);
        return res.status(500).json({
            mensaje: 'Error al eliminar cliente',
            error: error.message
        });
    }
};

const getProductosAdmin = async (req, res) => {
    try {
        const [productos] = await database.promise().query(queryAdmin.listarProductosAdmin);
        return res.status(200).json(productos);
    } catch (error) {
        console.error('Error en getProductosAdmin:', error);
        return res.status(500).json({
            mensaje: 'Error al listar productos'
        });
    }
};

const updateProducto = async (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, precio, estado } = req.body;

    try {
        await database.promise().query(queryAdmin.actualizarProducto, [
            nombre,
            descripcion,
            precio,
            estado,
            id
        ]);

        return res.status(200).json({
            mensaje: 'Producto actualizado correctamente'
        });
    } catch (error) {
        console.error('Error en updateProducto:', error);
        return res.status(500).json({
            mensaje: 'Error al actualizar producto',
            error: error.message
        });
    }
};

const getPromociones = async (req, res) => {
    try {
        const [promociones] = await database.promise().query(queryAdmin.listarPromociones);
        return res.status(200).json(promociones);
    } catch (error) {
        console.error('Error en getPromociones:', error);
        return res.status(500).json({
            mensaje: 'Error al listar promociones'
        });
    }
};

const createPromocion = async (req, res) => {
    const {
        nombre,
        descripcion,
        tipo_descuento,
        valor_descuento,
        fecha_inicio,
        fecha_fin,
        estado = 'activo',
        id_producto
    } = req.body;

    // Si no se selecciona un producto, se envía NULL.
    // El procedimiento almacenado interpreta NULL como todos los productos.
    const idProducto =
        id_producto === '' || id_producto === undefined || id_producto === null
            ? null
            : Number(id_producto);

    if (
        idProducto !== null &&
        (!Number.isInteger(idProducto) || idProducto <= 0)
    ) {
        return res.status(400).json({
            mensaje: 'El producto seleccionado no es válido.'
        });
    }

    try {
        // Ejecutamos el procedimiento almacenado para crear la promoción
        // y asociarla al producto seleccionado o a todos los productos.
        const [resultados] = await database.promise().query(
            'CALL sp_crear_promocion(?, ?, ?, ?, ?, ?, ?, ?)',
            [
                nombre,
                descripcion || null,
                tipo_descuento,
                valor_descuento,
                fecha_inicio,
                fecha_fin,
                estado,
                idProducto
            ]
        );

        // Recuperamos el ID que devuelve el procedimiento almacenado.
        const filaId = resultados.flat(Infinity).find(
            fila => fila && fila.id_promocion !== undefined
        );

        return res.status(201).json({
            mensaje: 'Promoción creada correctamente',
            id_promocion: filaId?.id_promocion
        });

    } catch (error) {
        console.error('Error en createPromocion:', error);

        return res.status(error.sqlState === '45000' ? 400 : 500).json({
            mensaje: error.message || 'Error al crear promoción'
        });
    }
};

export default {
    getDashboard,
    getClientes,
    updateCliente,
    deleteCliente,
    getProductosAdmin,
    updateProducto,
    getPromociones,
    createPromocion
};
