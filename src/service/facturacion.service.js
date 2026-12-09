
import query from "../sql/pago.js";

const generarFacturacion = async (connection, datos) => {

    const {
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
    } = datos;

    
    const [estadoPago] = await connection.query(
        query.consultarEstadoPago,
        [id_pago, id_pedido]
    );

    if (estadoPago.length === 0) {
        throw new Error("No se encontró el pago");
    }

    if (estadoPago[0].estado !== "aprobado") {
        throw new Error("El pago todavía no está aprobado");
    }

    
    const [facturacion] = await connection.query(
        query.insertFacturacion,
        [
            tipo_comprobante,
            serie,
            numero,
            subtotal,
            igv,
            total,
            ruc,
            razon_social,
            direccion_fiscal,
            id_pedido
        ]
    );

    return facturacion.insertId;
};

export default {
    generarFacturacion
};
