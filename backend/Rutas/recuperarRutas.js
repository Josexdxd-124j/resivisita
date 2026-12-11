import express from "express";
import {pedirCodigo, verificarCodigo, cambiarPassword} 
from '../Controladores/recuperarControlador.js';
const rutas = express.Router();
rutas.post('/codigo', pedirCodigo)
rutas.post('/verificar', verificarCodigo)
rutas.post('/cambiar', cambiarPassword)
export default rutas;
