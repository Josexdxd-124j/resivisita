import express from "express";
import {obtBitacoras, insertaBitacora} 
from '../Controladores/bitacoraControlador.js';
const rutas = express.Router();
rutas.get('/', obtBitacoras)
rutas.post('/', insertaBitacora)
export default rutas;
