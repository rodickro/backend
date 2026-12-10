const resumenVentas = `
    SELECT
        (SELECT IFNULL(SUM(total), 0) FROM facturacion) AS ventas_totales,
        (SELECT COUNT(*) FROM pedido) AS total_pedidos,
        (SELECT COUNT(*) FROM cliente WHERE id_rol = 1) AS total_clientes,
        (SELECT COUNT(*) FROM producto WHERE estado = 'activo') AS productos_activos
`;

const rankingCompradores = `
    SELECT
        c.id_cliente,
        CONCAT(c.nombres, ' ', c.apellidos) AS cliente,
        c.correo,
        COUNT(p.id_pedido) AS total_pedidos,
        IFNULL(SUM(f.total), 0) AS total_gastado
    FROM cliente c
    INNER JOIN carrito car ON car.id_cliente = c.id_cliente
    INNER JOIN pedido p ON p.id_carrito = car.id_carrito
    INNER JOIN facturacion f ON f.id_pedido = p.id_pedido
    GROUP BY c.id_cliente, c.nombres, c.apellidos, c.correo
    ORDER BY total_gastado DESC
    LIMIT 10
`;

const productosMasVendidos = `
    SELECT
        pr.id_producto,
        pr.nombre,
        pr.precio,
        pr.imagen_url,
        SUM(df.cantidad) AS unidades_vendidas,
        SUM(df.subtotal) AS ingresos_generados
    FROM detallefacturacion df
    INNER JOIN productovariante pv ON pv.id_variante = df.id_variante
    INNER JOIN producto pr ON pr.id_producto = pv.id_producto
    GROUP BY pr.id_producto, pr.nombre, pr.precio, pr.imagen_url
    ORDER BY unidades_vendidas DESC
    LIMIT 10
`;

const listarClientes = `
    SELECT id_cliente, nombres, apellidos, dni, telefono, correo, id_rol
    FROM cliente
    ORDER BY id_cliente DESC
`;

const actualizarCliente = `
    UPDATE cliente
    SET nombres = ?, apellidos = ?, telefono = ?, correo = ?
    WHERE id_cliente = ?
`;

const eliminarCliente = `
    DELETE FROM cliente
    WHERE id_cliente = ? AND id_rol <> 2
`;

const listarProductosAdmin = `
    SELECT
        pr.id_producto,
        pr.nombre,
        pr.descripcion,
        pr.precio,
        pr.estado,
        pr.imagen_url,
        IFNULL(SUM(inv.stock_disponible), 0) AS stock_disponible
    FROM producto pr
    LEFT JOIN productovariante pv ON pv.id_producto = pr.id_producto
    LEFT JOIN inventario inv ON inv.id_variante = pv.id_variante
    GROUP BY pr.id_producto, pr.nombre, pr.descripcion, pr.precio, pr.estado, pr.imagen_url
    ORDER BY pr.id_producto ASC
`;

const actualizarProducto = `
    UPDATE producto
    SET nombre = ?, descripcion = ?, precio = ?, estado = ?
    WHERE id_producto = ?
`;

const listarPromociones = `
    SELECT * FROM promocion
    ORDER BY id_promocion DESC
`;

const crearPromocion = `
    INSERT INTO promocion (nombre, descripcion, tipo_descuento, valor_descuento, fecha_inicio, fecha_fin, estado)
    VALUES (?, ?, ?, ?, ?, ?, ?)
`;

const asignarPromocionProducto = `
    INSERT IGNORE INTO productopromocion (id_producto, id_promocion)
    VALUES (?, ?)
`;

export default {
    resumenVentas,
    rankingCompradores,
    productosMasVendidos,
    listarClientes,
    actualizarCliente,
    eliminarCliente,
    listarProductosAdmin,
    actualizarProducto,
    listarPromociones,
    crearPromocion,
    asignarPromocionProducto
};