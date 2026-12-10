
import database from "../database.js";
import query from "../sql/pedido.js";

const generarPedidoController = async (req, res) => {
    const { id_direccion, id_carrito } = req.body;

    // Validar los datos antes de conectarse a la base de datos
    if (!id_direccion || !id_carrito) {
        return res.status(400).json({
            pedido: false,
            message: "Debes seleccionar una dirección y un carrito válido."
        });
    }

    let connection;

    try {
        connection = await database.promise().getConnection();

        const [pedido] = await connection.query(
            query.InsertPedido,
            [id_carrito, id_direccion]
        );

        if (pedido.affectedRows === 0) {
            return res.status(400).json({
                pedido: false,
                message: "No se pudo registrar el pedido."
            });
        }

        return res.status(201).json({
            message: "Pedido realizado correctamente, pendiente de pago.",
            pedidoID: pedido.insertId
        });

    } catch (error) {
        console.error("Error al generar pedido:", error);

        return res.status(500).json({
            pedido: false,
            message: "No se pudo realizar el pedido."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const consultarPedidosClienteController = async (req, res) => {
    const id_cliente = req.user?.id_cliente;

    if (!id_cliente) {
        return res.status(401).json({
            pedidos: false,
            message: "No se pudo identificar al cliente."
        });
    }

    let connection;

    try {
        connection = await database.promise().getConnection();

        const [pedidos] = await connection.query(
            query.consultarPedidosCliente,
            [id_cliente]
        );

        return res.status(200).json({
            pedidos
        });

    } catch (error) {
        console.error("Error al consultar pedidos:", error);

        return res.status(500).json({
            pedidos: false,
            message: "No se pudo obtener el historial de pedidos."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};
export default {
    generarPedidoController,
    consultarPedidosClienteController
};