const insertPago = `INSERT INTO pago(id_pedido,monto,metodo_pago,codigo_transaccion, estado) VALUES (?,?,?,?,"pendiente")`;
const actualizarEstadoPago = `UPDATE pago SET estado = ? WHERE id_pago = ? ;`;
const actualizarEstadoPedido = `UPDATE pedido SET estado = ? WHERE id_pedido  = ?;`
const consultarEstadoPago = `SELECT estado FROM pago WHERE id_pago = ? AND id_pedido = ?;`;
const insertFacturacion = `INSERT INTO facturacion(tipo_comprobante,serie,numero,subtotal,igv,total,ruc,razon_social,direccion_fiscal,id_pedido) VALUES (?,?,?,?,?,?,?,?,?,?)`;


const consultarPagosPendientes = `SELECT * FROM pago WHERE estado = 'pendiente' AND id_pedido = ?`;


export default {

    insertPago,
    actualizarEstadoPago,
    actualizarEstadoPedido,
    consultarEstadoPago,
    insertFacturacion,
    consultarPagosPendientes
}