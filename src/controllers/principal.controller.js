
import database from "../database.js";
import queryProducts from "../sql/products.js";

const callAllProducts = async (req, res) => {
    try {
        // Obtener todos los productos junto con sus tallas disponibles.
        // Los filtros se aplicarán localmente en el frontend.
        const [products] = await database.promise().query(
            queryProducts.selectAllProductsWhitFilter
        );

        res.json(products);

    } catch (error) {
        console.error('Error retrieving products:', error);
        res.status(500).json({
            error: 'Error retrieving products'
        });
    }
};

export default { callAllProducts };









