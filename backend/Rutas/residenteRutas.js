import express from "express";
import {obtResidentes, obtResidente, insertaResidente, actualizaResidente, eliminaResidente} 
from '../Controladores/residenteControlador.js';
const rutas = express.Router();
rutas.get('/', obtResidentes)
rutas.get('/:id', obtResidente)
rutas.post('/', insertaResidente)
rutas.patch('/:id',actualizaResidente)
rutas.delete('/:id',eliminaResidente)
export default rutas;
