import database from "../database.js";
import query from "../sql/pedido.js"


const generarPedidoController = async (req, res) => {

    const { id_direccion, id_carrito } = req.body;

    let connection;

    try {

        connection = await database.promise().getConnection();

        if (!id_direccion || !id_carrito) {

            return res.status(400).json({
                tieneDirecciones: true,
                message: 'No exite direccion o carrito para realizar el pedido ',
                direcciones: []
            });
        }

        const [pedido] = await connection.query(query.InsertPedido, [id_carrito, id_direccion]);

        if (pedido.affectedRows === 0) {
            return res.status(400).json({
                message: "Hubo error, no se puedo realizar el pedido ",
                pedido: false

            })
        }

        return res.status(201).json({
            message: "Pedido realizado correctamente , PENDIENTE A PAGO ",
            pedidoID: pedido.insertId
        })



    } catch (error) {

    
        console.error('Error al generar pedido:', error);

        return res.status(500).json({
            message: 'No se pudo realizar el pedido'
        });

    } finally {

        if (connection) {
            connection.release();
        }
    }
};

export default {
    generarPedidoController
} 