import 'dotenv/config';
import express from 'express';
import {conectaDB} from './config/bd.js';
import cors from 'cors'
import swaggerUi from 'swagger-ui-express';
import { documentacion } from './swagger.js';
import usuarioRutas from './Rutas/usuarioRutas.js';
import residenteRutas from './Rutas/residenteRutas.js';
import visitaRutas from './Rutas/visitaRutas.js';
import reservaRutas from './Rutas/reservaRutas.js';
import bitacoraRutas from './Rutas/bitacoraRutas.js';
import recuperarRutas from './Rutas/recuperarRutas.js';
const app = express();
app.use(cors());
app.use(express.json());
conectaDB();
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(documentacion));
app.use('/usuarios', usuarioRutas);
app.use('/residentes', residenteRutas);
app.use('/visitas', visitaRutas);
app.use('/reservas', reservaRutas);
app.use('/bitacora', bitacoraRutas);
app.use('/recuperar', recuperarRutas);

const PUERTO = process.env.PORT || 3001;
app.listen(PUERTO, () => {
    console.log(`Servidor en http://localhost:${PUERTO}`);
});
