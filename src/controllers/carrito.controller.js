
import database from "../database.js";
import queryCar from "../sql/carrito.js";
import reservar from "../utils/createReserva.js";

const INcarritoController = async (req, res) => {

    const { id_variante, cantidad } = req.body;
    const id_cliente = req.user.id_cliente;

    const connection = await database.promise().getConnection();

    try {

        await connection.beginTransaction();

        // 1. Buscar carrito activo del cliente
        const [carritos] = await connection.query(
            queryCar.selectCar,
            [id_cliente]
        );

        let id_carrito;

        // 2. Crear carrito si no existe
        if (carritos.length > 0) {

            id_carrito = carritos[0].id_carrito;

        } else {

            const [resultado] = await connection.query(
                queryCar.insertCar,
                [id_cliente]
            );

            id_carrito = resultado.insertId;
        }

        // 3. Insertar detalle del carrito
        const [detallecarrito] = await connection.query(
            queryCar.insertCarDetail,
            [id_carrito, id_variante, cantidad]
        );

        const id_detallecarrito = detallecarrito.insertId;

        // 4. Crear reserva usando la misma conexión
        const resultadoReserva = await reservar(
            connection,
            id_detallecarrito,
            cantidad
        );

        if (!resultadoReserva.exitoso) {
            throw new Error("No se pudo crear la reserva");
        }

        // 5. Confirmar transacción
        await connection.commit();

        return res.status(201).json({
            message: 'Producto agregado y reservado correctamente',
            id_cliente,
            id_carrito,
            id_detallecarrito,
            id_reserva: resultadoReserva.id_reserva,
            id_variante,
            cantidad
        });

    } catch (error) {

        await connection.rollback();

        console.error("Error al agregar al carrito:", error);

        return res.status(500).json({
            message: error.message || "Error al agregar producto al carrito"
        });

    } finally {

        connection.release();

    }
};

// Mostrar carrito
const OUTcarritoController = async (req, res) => {

    const id_cliente = req.user.id_cliente;

    let connection;

    try {
        connection = await database.promise().getConnection();

        const [resultados] = await connection.query(
            queryCar.ShowCarrito,
            [id_cliente]
        );

        return res.status(200).json({
            productos: resultados
        });

    } catch (error) {

        console.error("Error al mostrar el carrito:", error);

        return res.status(500).json({
            message: "No se pudo mostrar el carrito"
        });

    } finally {

        if (connection) {
            connection.release();
        }

    }
};

const deleteProductoCarritoController = async (req, res) => {

    const { id_carrito, id_detalle_carrito, id_variante } = req.query;
    const id_cliente = req.user.id_cliente;

    let connection;

    try {

        connection = await database.promise().getConnection();

        await connection.beginTransaction();

        const [eliminado] = await connection.query(
            queryCar.deleteDCinCarrito,
            [id_carrito, id_detalle_carrito, id_variante]
        );

        if (eliminado.affectedRows === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: 'No se encontró el producto en el carrito'
            });
        }

        await connection.commit();

        return res.status(200).json({
            message: 'Producto eliminado del carrito correctamente'
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error('Error al eliminar producto del carrito:', error);

        return res.status(500).json({
            message: 'Error al eliminar el producto del carrito'
        });

    } finally {

        if (connection) {
            connection.release();
        }

    }
};

const updateCantidadCarritoController = async (req, res) => {
    const { id_detalle_carrito, cantidad } = req.body;
    const id_cliente = req.user.id_cliente;

    const nuevaCantidad = Number(cantidad);

    if (!id_detalle_carrito || !Number.isInteger(nuevaCantidad) || nuevaCantidad < 1) {
        return res.status(400).json({
            message: 'La cantidad debe ser un número entero mayor o igual a 1'
        });
    }

    let connection;

    try {
        connection = await database.promise().getConnection();
        await connection.beginTransaction();

        const [filas] = await connection.query(
            queryCar.selectDetalleConStock,
            [id_detalle_carrito, id_cliente]
        );

        if (filas.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                message: 'No se encontró el producto en tu carrito'
            });
        }

        const stockDisponible = Number(filas[0].stock_disponible);

        if (nuevaCantidad > stockDisponible) {
            await connection.rollback();
            return res.status(400).json({
                message: `Stock insuficiente. Máximo disponible: ${stockDisponible}`
            });
        }

        await connection.query(
            queryCar.updateCantidadDetalle,
            [nuevaCantidad, id_detalle_carrito]
        );

        await connection.query(
            queryCar.updateCantidadReserva,
            [nuevaCantidad, id_detalle_carrito]
        );

        await connection.commit();

        return res.status(200).json({
            message: 'Cantidad actualizada correctamente',
            id_detalle_carrito,
            cantidad: nuevaCantidad
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Error al actualizar cantidad del carrito:', error);

        return res.status(500).json({
            message: 'Error al actualizar la cantidad del producto'
        });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

export default {
    INcarritoController,
    OUTcarritoController,
    updateCantidadCarritoController,
    deleteProductoCarritoController
};
