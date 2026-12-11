import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Usuario } from '../Modelos/usuarioModelo.js';
import { transporte } from '../config/correo.js';

// Minutos que dura el código y cantidad de intentos permitidos
const MINUTOS_VALIDEZ = 5;
const MAX_INTENTOS = 3;

// codigos: guarda los códigos pendientes en la memoria del servidor.
// Cada correo tiene su código, la hora en que vence y los intentos fallidos
const codigos = new Map();

// Revisa si el código escrito es correcto. Devuelve true o false
const codigoValido = (correo, codigo) => {
    const pendiente = codigos.get(correo);
    // No hay código pedido para ese correo
    if(!pendiente)
        return false;
    // El código ya venció
    if(Date.now() > pendiente.vence){
        codigos.delete(correo);
        return false;
    }
    // El código no coincide: se cuenta el intento y a los 3 fallos se borra el código
    if(pendiente.codigo !== String(codigo)){
        pendiente.intentos++;
        if(pendiente.intentos >= MAX_INTENTOS)
            codigos.delete(correo);
        return false;
    }
    return true;
}

// PASO 1: genera un código de 6 dígitos y lo envía por correo
export const pedirCodigo = async(req,res) => {
    const correo = String(req.body.correo || '').trim().toLowerCase();
    const usuario = await Usuario.findOne({where:{correo}});
    if(usuario){
        // randomInt crea un número al azar de 6 dígitos
        const codigo = String(crypto.randomInt(100000, 1000000));
        codigos.set(correo, {codigo, vence: Date.now() + MINUTOS_VALIDEZ * 60 * 1000, intentos: 0});
        try{
            await transporte.sendMail({
                from: process.env.CORREO_USUARIO,
                // CORREO_DESTINO: a dónde llegan todos los códigos (si está vacío, se envía al correo del usuario)
                to: process.env.CORREO_DESTINO || correo,
                subject: 'ResiVisita - Recuperación de contraseña',
                text: 'Se pidió recuperar la contraseña de la cuenta: ' + correo + '\n\n' +
                      'Código de recuperación: ' + codigo + '\n\n' +
                      'Vale ' + MINUTOS_VALIDEZ + ' minutos. Si no lo pediste, ignora este mensaje.'
            });
        }catch(error){
            codigos.delete(correo);
            console.log('No se pudo enviar el correo', error.message);
            return res.status(500).json({mensaje: 'no se pudo enviar el correo'})
        }
    }
    // Se responde lo mismo exista o no el correo (así no se revela qué correos están registrados)
    res.json({mensaje: 'si el correo esta registrado, se envio un codigo'})
}

// PASO 2: comprueba que el código sea correcto
export const verificarCodigo = async(req,res) => {
    const correo = String(req.body.correo || '').trim().toLowerCase();
    if(!codigoValido(correo, req.body.codigo))
        return res.status(401).json({mensaje: 'codigo incorrecto o vencido'})
    res.json({mensaje: 'codigo correcto'})
}

// PASO 3: guarda la contraseña nueva (encriptada) si el código sigue siendo correcto
export const cambiarPassword = async(req,res) => {
    const correo = String(req.body.correo || '').trim().toLowerCase();
    const password = req.body.password;
    if(!password || password.length < 8)
        return res.json({mensaje: 'la contraseña debe tener minimo 8 caracteres'})
    if(!codigoValido(correo, req.body.codigo))
        return res.status(401).json({mensaje: 'codigo incorrecto o vencido'})
    const passwordEncriptada = await bcrypt.hash(password, 10);
    await Usuario.update({password: passwordEncriptada}, {where:{correo}});
    // El código se borra: solo sirve una vez
    codigos.delete(correo);
    res.json({mensaje: 'contraseña actualizada'})
}
