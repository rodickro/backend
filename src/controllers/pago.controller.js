
import database from "../database.js";
import query from "../sql/pago.js";
import facturacionService from "../service/facturacion.service.js";

const generarPago = async (req, res) => {

    const {
        id_pedido,
        monto,
        metodo_pago,
        codigo_transaccion,
        tipo_comprobante,
        serie,
        numero,
        subtotal,
        igv,
        total,
        ruc,
        razon_social,
        direccion_fiscal
    } = req.body;

    let connection;

    try {
        connection = await database.promise().getConnection();

        await connection.beginTransaction();

        // Buscar si ya existe un pago pendiente
        const [pagosPendientes] = await connection.query(
            query.consultarPagosPendientes,
            [id_pedido]
        );

        let id_pago;

        if (pagosPendientes.length > 0) {

            id_pago = pagosPendientes[0].id_pago;

        } else {

            // Registrar un nuevo pago
            const [nuevoPago] = await connection.query(
                query.insertPago,
                [id_pedido, monto, metodo_pago, codigo_transaccion]
            );

            if (nuevoPago.affectedRows === 0) {
                throw new Error("No se pudo registrar el pago");
            }

            id_pago = nuevoPago.insertId;
        }

        // Simulación de respuesta de la pasarela de pago
        const resultado = "aprobado";

        // Actualizar el estado del pago
        await connection.query(
            query.actualizarEstadoPago,
            [resultado, id_pago]
        );

        // Si el pago es rechazado, finalizar la transacción
        if (resultado === "rechazado") {

            await connection.commit();

            return res.status(200).json({
                message: "El pago fue rechazado",
                estado: resultado,
                pagoID: id_pago
            });
        }

// Actualizar el estado del pedido
await connection.query(
    query.actualizarEstadoPedido,
    ["procesando", id_pedido]
);

// Marcar el carrito como comprado
await connection.query(
    query.actualizarEstadoCarrito,
    [id_pedido]
);

// Crear automáticamente el envío
await connection.query(
    query.crearEnvio,
    [id_pedido]
);
        // Generar la factura
        const id_facturacion = await facturacionService.generarFacturacion(
            connection,
            {
                id_pago,
                id_pedido,
                tipo_comprobante,
                serie,
                numero,
                subtotal,
                igv,
                total,
                ruc,
                razon_social,
                direccion_fiscal
            }
        );

        await connection.commit();

        return res.status(200).json({
            message: "Pago aprobado y factura generada correctamente",
            estado: resultado,
            pagoID: id_pago,
            facturacionID: id_facturacion
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Error al procesar el pago:", error);

        return res.status(500).json({
            message: "Error al procesar el pago",
            error: error.message
        });

    } finally {

        if (connection) {
            connection.release();
        }
    }
};

export default {
    generarPago
};
