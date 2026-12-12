import nodemailer from 'nodemailer';
const transporte = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.CORREO_USUARIO,
        pass: process.env.CORREO_CLAVE
    }
});

export async function enviarCorreo(destino, asunto, texto) {
    if (process.env.RESEND_API_KEY) {
        const respuesta = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + process.env.RESEND_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ from: 'ResiVisita <onboarding@resend.dev>', to: [destino], subject: asunto, text: texto })
        });
        if (!respuesta.ok) throw new Error('Resend respondio ' + respuesta.status);
        return;
    }
    await transporte.sendMail({ from: process.env.CORREO_USUARIO, to: destino, subject: asunto, text: texto });
}
