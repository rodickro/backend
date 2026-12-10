
const InsertDireccion = `INSERT INTO direccion(id_cliente,direccion,referencia, distrito,provincia,departamento, estado)
VALUES (?,?,?,?,?,?,'activo');`;

const extraerDireccion = `SELECT * FROM direccion WHERE id_cliente = ? AND estado = 'activo';`;

const InsertPedido = `INSERT INTO pedido (id_carrito, id_direccion)
VALUES (?,?);`;

// Obtener los pedidos realizados por un cliente
const consultarPedidosCliente = `
    SELECT
        p.id_pedido,
        p.fecha_pedido,
        p.estado AS estado_pedido,
        f.tipo_comprobante,
        f.serie,
        f.numero,
        f.total,
        e.empresa_delivery,
        e.codigo_seguimiento,
        e.estado AS estado_envio
    FROM pedido p
    INNER JOIN carrito c ON c.id_carrito = p.id_carrito
    LEFT JOIN facturacion f ON f.id_pedido = p.id_pedido
    LEFT JOIN envio e ON e.id_pedido = p.id_pedido
    WHERE c.id_cliente = ?
      AND p.estado <> 'pendiente_pago'
    ORDER BY p.fecha_pedido DESC;
`;

export default {
    InsertDireccion,
    extraerDireccion,
    InsertPedido,
    consultarPedidosCliente
};
