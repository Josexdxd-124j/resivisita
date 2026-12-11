import express from "express";
import {obtReservas, obtReserva, insertaReserva, actualizaReserva, eliminaReserva} 
from '../Controladores/reservaControlador.js';
const rutas = express.Router();
rutas.get('/', obtReservas)
rutas.get('/:id', obtReserva)
rutas.post('/', insertaReserva)
rutas.patch('/:id',actualizaReserva)
rutas.delete('/:id',eliminaReserva)
export default rutas;
