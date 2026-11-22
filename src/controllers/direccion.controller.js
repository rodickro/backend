import database from "../database.js";
import query from "../sql/direccion.js"


const mostrarDirecciones = async (req, res) => {

    const id_cliente = req.user.id_cliente;

    let connection;

    try {


        connection = await database.promise().getConnection();
        const [direcciones] = await connection.query(query.selectdirecciones, [id_cliente]);

        if (direcciones.length === 0) {
            return res.json({
                message: "El cliente no registra direcciones ",
                direcciones: false
            })

        }

        return res.json({
            message: "Se obtuvo las direcciones del cliente",
            direcciones: direcciones

        })

    } catch (error) {
        console.error("Error al extraer direcciones:", error);
        return res.status(400).json({
            message: "Error al extraer direcciones del cliente : ", error
        })

    } finally {

        if (connection) {
            connection.release();
        }
    }

}

const InsertDirecciones = async (req, res) => {
    const { direccion, referencia, distrito, provincia, departamento } = req.body;

    const id_cliente = req.user.id_cliente;

    let connection;
    try {
        connection = await database.promise().getConnection();

        const [direccionInsert] = await connection.query(query.insertDireccion, [
            id_cliente,
            direccion,
            referencia,
            distrito,
            provincia,
            departamento
        ])


        if (direccionInsert.affectedRows === 0) {
            return res.status(400).json({
                message: "No se puedo almacenar la direccion"
            })
        }

        return res.status(200).json({
            message: "Direccion guardada exitosamente",
            idDireccion: direccionInsert.insertId

        })

    } catch (error) {
        console.error("Error al registrar dirección:", error);
        return res.status(500).json({
            message: "Error interno al intentar guardar la direccion"
        })

    } finally {

        if (connection) {
            connection.release();
        }
    }
}

export default {
    InsertDirecciones,
    mostrarDirecciones

}