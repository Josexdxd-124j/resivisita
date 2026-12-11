// nodemailer: librería que envía correos desde Node.js
import nodemailer from 'nodemailer';

// transporte: la cuenta de Gmail desde la que se envían los correos.
// El correo y la clave de aplicación se leen del archivo .env (así no quedan escritos en el código)
export const transporte = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.CORREO_USUARIO,
        pass: process.env.CORREO_CLAVE
    }
});
