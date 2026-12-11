import express from "express";
import {obtUsuarios, obtUsuario, insertaUsuario, actualizaUsuario, eliminaUsuario, loginUsuario} 
from '../Controladores/usuarioControlador.js';
const rutas = express.Router();
rutas.get('/', obtUsuarios)
rutas.get('/:id', obtUsuario)
rutas.post('/', insertaUsuario)
rutas.post('/login', loginUsuario)
rutas.patch('/:id',actualizaUsuario)
rutas.delete('/:id',eliminaUsuario)
export default rutas;
