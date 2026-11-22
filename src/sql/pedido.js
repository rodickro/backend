const InsertDireccion = `INSERT INTO direccion(id_cliente,direccion,referencia, distrito,provincia,departamento, estado)
VAlUES (?,?,?,?,?,?,'activo'); `;
const extraerDireccion = `SELECT * FROM direccion WHERE id_cliente = ? AND estado = 'activo';`;


const InsertPedido = `INSERT INTO pedido (id_carrito, id_direccion)
VALUES (?,?);`;

export default { 
    InsertDireccion,
    extraerDireccion,
    InsertPedido
}