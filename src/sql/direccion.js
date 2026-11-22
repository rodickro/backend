
const selectdirecciones = `SELECT * FROM direccion WHERE id_cliente = ? AND estado = "activo";`;

const insertDireccion = `INSERT INTO direccion(id_cliente , direccion , referencia , distrito, provincia, departamento, estado) 
VALUES (?,?,?,?,?,?,"activo")`;



export default {
    selectdirecciones,
    insertDireccion

}