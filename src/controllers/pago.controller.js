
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


        const [pagosPendientes] = await connection.query(
            query.consultarPagosPendientes,
            [id_pedido]
        );

        let id_pago;


        if (pagosPendientes.length > 0) {

            id_pago = pagosPendientes[0].id_pago;

        } else {


            const [nuevoPago] = await connection.query(
                query.insertPago,
                [id_pedido, monto, metodo_pago, codigo_transaccion]
            );

            if (nuevoPago.affectedRows === 0) {
                throw new Error("No se pudo registrar el pago");
            }

            id_pago = nuevoPago.insertId;
        }

        // SIMULACIÓN DE RESPUESTA DE LA PASARELA
        const resultado = "aprobado";


        await connection.query(
            query.actualizarEstadoPago,
            [resultado, id_pago]
        );


        if (resultado === "rechazado") {

            await connection.commit();

            return res.status(200).json({
                message: "El pago fue rechazado",
                estado: resultado,
                pagoID: id_pago
            });
        }


        await connection.query(
            query.actualizarEstadoPedido,
            ["pagado", id_pedido]
        );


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

        console.log("Error al procesar el pago:", error);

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
