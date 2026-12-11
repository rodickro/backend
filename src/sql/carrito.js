const selectCar = 'SELECT id_carrito FROM carrito WHERE id_cliente = ? AND estado = "activo"';

const insertCar = 'INSERT INTO carrito (id_cliente, fecha_creacion, estado) VALUES (?, NOW(), "activo")';

const insertCarDetail = 'INSERT INTO detallecarrito (id_carrito, id_variante, cantidad) VALUES (?, ?, ?)';


const ShowCarrito = `
    SELECT
        cl.id_cliente,
        c.id_carrito,
        pv.id_variante,
        dc.id_detalle_carrito,
        p.nombre AS producto,
        t.nombre AS talla,
        co.nombre AS color,

        p.precio AS precio_original,

        F_calcularPrecioFinal(
            p.id_producto,
            p.precio
        ) AS precio_unitario,

        COALESCE(inv.stock_disponible, 0) AS stock_disponible,
        dc.cantidad,

        F_verificarPromocion(
            p.id_producto,
            p.precio
        ) AS descuentoXUnidad,

        (
            F_calcularPrecioFinal(
                p.id_producto,
                p.precio
            ) * dc.cantidad
        ) AS importe

    FROM detallecarrito dc
    INNER JOIN carrito c
        ON dc.id_carrito = c.id_carrito
    INNER JOIN cliente cl
        ON cl.id_cliente = c.id_cliente
    INNER JOIN productovariante pv
        ON dc.id_variante = pv.id_variante
    INNER JOIN producto p
        ON p.id_producto = pv.id_producto
    INNER JOIN talla t
        ON t.id_talla = pv.id_talla
    INNER JOIN color co
        ON co.id_color = pv.id_color
    LEFT JOIN inventario inv
        ON inv.id_variante = pv.id_variante

    WHERE cl.id_cliente = ?
      AND c.estado = 'activo'
`;


const selectDetalleConStock = `
    SELECT
        dc.id_detalle_carrito,
        dc.id_carrito,
        dc.id_variante,
        dc.cantidad,
        COALESCE(inv.stock_disponible, 0) AS stock_disponible
    FROM detallecarrito dc
    INNER JOIN carrito c ON dc.id_carrito = c.id_carrito
    LEFT JOIN inventario inv ON inv.id_variante = dc.id_variante
    WHERE dc.id_detalle_carrito = ?
      AND c.id_cliente = ?
      AND c.estado = 'activo'
`;

const updateCantidadDetalle = `
    UPDATE detallecarrito
    SET cantidad = ?
    WHERE id_detalle_carrito = ?
`;

const updateCantidadReserva = `
    UPDATE reserva
    SET cantidad_reservada = ?
    WHERE id_detalle_carrito = ?
      AND estado = 'activo'
`;

const deleteDCinCarrito = `
    DELETE FROM detallecarrito
    WHERE id_carrito = ?
    AND id_detalle_carrito = ?
    AND id_variante = ?
`;

export default {
    selectCar,
    insertCar,
    insertCarDetail,
    ShowCarrito,
    selectDetalleConStock,
    updateCantidadDetalle,
    updateCantidadReserva,
    deleteDCinCarrito
};
