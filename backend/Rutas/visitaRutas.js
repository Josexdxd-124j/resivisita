import express from "express";
import {obtVisitas, obtVisita, insertaVisita, actualizaVisita, eliminaVisita} 
from '../Controladores/visitaControlador.js';
const rutas = express.Router();
rutas.get('/', obtVisitas)
rutas.get('/:id', obtVisita)
rutas.post('/', insertaVisita)
rutas.patch('/:id',actualizaVisita)
rutas.delete('/:id',eliminaVisita)
export default rutas;
