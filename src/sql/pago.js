
const insertPago = `
    INSERT INTO pago (
        id_pedido,
        monto,
        metodo_pago,
        codigo_transaccion,
        estado
    )
    VALUES (?, ?, ?, ?, "pendiente")
`;

const actualizarEstadoPago = `
    UPDATE pago
    SET estado = ?
    WHERE id_pago = ?
`;

const actualizarEstadoPedido = `
    UPDATE pedido
    SET estado = ?
    WHERE id_pedido = ?
`;

const actualizarEstadoCarrito = `
    UPDATE carrito c
    INNER JOIN pedido p ON p.id_carrito = c.id_carrito
    SET c.estado = 'comprado'
    WHERE p.id_pedido = ?
`;

const consultarEstadoPago = `
    SELECT estado
    FROM pago
    WHERE id_pago = ? AND id_pedido = ?
`;

const insertFacturacion = `
    INSERT INTO facturacion (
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
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

const consultarPagosPendientes = `
    SELECT *
    FROM pago
    WHERE estado = 'pendiente'
    AND id_pedido = ?
`;

// Crear el envío automáticamente al aprobar el pago
const crearEnvio = `
    INSERT INTO envio (
        id_pedido,
        empresa_delivery,
        codigo_seguimiento,
        fecha_asignacion,
        estado
    )
    VALUES (?, 'Delivery simulado', NULL, CURRENT_TIMESTAMP, 'preparando')
    ON DUPLICATE KEY UPDATE id_envio = id_envio
`;

export default {
    insertPago,
    actualizarEstadoPago,
    actualizarEstadoPedido,
    actualizarEstadoCarrito,
    consultarEstadoPago,
    insertFacturacion,
    consultarPagosPendientes,
    crearEnvio
};
