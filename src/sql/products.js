
const selectAllProductsWhitFilter = `
    SELECT
        pro.id_producto AS idproducto,
        pro.nombre,
        pro.descripcion,
        pro.precio,
        pro.estado,
        pro.imagen_url,
        cat.nombre AS Categoría,
        gen.nombre AS Género,
        subcat.nombre AS Subcategoria,
        ma.nombre AS Marca,

        CASE
            WHEN COALESCE(
                F_verificarPromocion(pro.id_producto, pro.precio),
                0
            ) > 0 THEN 1
            ELSE 0
        END AS Descuento,

        COALESCE(
            F_verificarPromocion(pro.id_producto, pro.precio),
            0
        ) AS monto_descuento,

        F_calcularPrecioFinal(
            pro.id_producto,
            pro.precio
        ) AS precio_final,

        COALESCE(
            (
                SELECT GROUP_CONCAT(
                    DISTINCT t.nombre
                    ORDER BY t.id_talla
                    SEPARATOR '|'
                )
                FROM productovariante prva
                INNER JOIN talla t
                    ON t.id_talla = prva.id_talla
                INNER JOIN inventario inv
                    ON inv.id_variante = prva.id_variante
                WHERE prva.id_producto = pro.id_producto
                  AND inv.stock_disponible > 0
            ),
            ''
        ) AS tallas

    FROM producto pro
    INNER JOIN subcategoria subcat
        ON subcat.id_subcategoria = pro.id_subcategoria
    INNER JOIN categoria cat
        ON subcat.id_categoria = cat.id_categoria
    INNER JOIN genero gen
        ON pro.id_genero = gen.id_genero
    INNER JOIN marca ma
        ON pro.id_marca = ma.id_marca
    WHERE 1=1
`;

// Registrar un producto
const insertProduct =
    'INSERT INTO producto (id_subcategoria, id_marca, id_genero, nombre, descripcion, precio, estado, fecha_registro, imagen_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';

// Modificar los datos de un producto
const alterProductData = 'UPDATE producto SET ';

// Eliminar un producto
const deleteProduct = 'DELETE FROM producto WHERE id_producto = ?';

// Obtener los detalles y descuentos de un producto

const productoInfo = `
    SELECT
        pr.id_producto AS idproducto,
        cat.nombre AS categoria,
        scat.nombre AS subcategoria,
        ge.nombre AS genero,
        ma.nombre AS marca,
        pr.nombre,
        pr.descripcion,
        pr.precio,
        pr.estado,
        pr.imagen_url,

        CASE
            WHEN COALESCE(
                F_verificarPromocion(pr.id_producto, pr.precio),
                0
            ) > 0 THEN 1
            ELSE 0
        END AS Descuento,

        COALESCE(
            F_verificarPromocion(pr.id_producto, pr.precio),
            0
        ) AS monto_descuento,

        F_calcularPrecioFinal(
            pr.id_producto,
            pr.precio
        ) AS precio_final

    FROM producto pr
    INNER JOIN marca ma
        ON pr.id_marca = ma.id_marca
    INNER JOIN genero ge
        ON pr.id_genero = ge.id_genero
    INNER JOIN subcategoria scat
        ON pr.id_subcategoria = scat.id_subcategoria
    INNER JOIN categoria cat
        ON scat.id_categoria = cat.id_categoria

    WHERE pr.id_producto = ?
`;


// Obtener variantes con su talla, color y stock disponible
const showVariants = `
    SELECT
        prva.id_variante AS idvariante,
        pr.id_producto,
        pr.nombre AS producto,
        t.id_talla,
        t.nombre AS talla,
        c.id_color,
        c.nombre AS color,
        inv.stock_disponible
    FROM producto pr
    INNER JOIN productovariante prva
        ON prva.id_producto = pr.id_producto
    INNER JOIN inventario inv
        ON inv.id_variante = prva.id_variante
    INNER JOIN talla t
        ON prva.id_talla = t.id_talla
    INNER JOIN color c
        ON prva.id_color = c.id_color
    WHERE pr.id_producto = ?
`;

export default {
    selectAllProductsWhitFilter,
    deleteProduct,
    insertProduct,
    alterProductData,
    productoInfo,
    showVariants
};
