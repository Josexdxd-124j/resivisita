import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Usuario } from '../Modelos/usuarioModelo.js';
import { enviarCorreo } from '../config/correo.js';

const MINUTOS_VALIDEZ = 5;
const MAX_INTENTOS = 3;

const codigos = new Map();

const codigoValido = (correo, codigo) => {
    const pendiente = codigos.get(correo);
    if(!pendiente)
        return false;
    if(Date.now() > pendiente.vence){
        codigos.delete(correo);
        return false;
    }
    if(pendiente.codigo !== String(codigo)){
        pendiente.intentos++;
        if(pendiente.intentos >= MAX_INTENTOS)
            codigos.delete(correo);
        return false;
    }
    return true;
}

export const pedirCodigo = async(req,res) => {
    const correo = String(req.body.correo || '').trim().toLowerCase();
    const usuario = await Usuario.findOne({where:{correo}});
    if(usuario){
        const codigo = String(crypto.randomInt(100000, 1000000));
        codigos.set(correo, {codigo, vence: Date.now() + MINUTOS_VALIDEZ * 60 * 1000, intentos: 0});
        try{
            await enviarCorreo(
                process.env.CORREO_DESTINO || correo,
                'ResiVisita - Recuperación de contraseña',
                'Se pidió recuperar la contraseña de la cuenta: ' + correo + '\n\n' +
                'Código de recuperación: ' + codigo + '\n\n' +
                'Vale ' + MINUTOS_VALIDEZ + ' minutos. Si no lo pediste, ignora este mensaje.'
            );
        }catch(error){
            codigos.delete(correo);
            console.log('No se pudo enviar el correo', error.message);
            return res.status(500).json({mensaje: 'no se pudo enviar el correo'})
        }
    }
    res.json({mensaje: 'si el correo esta registrado, se envio un codigo'})
}

export const verificarCodigo = async(req,res) => {
    const correo = String(req.body.correo || '').trim().toLowerCase();
    if(!codigoValido(correo, req.body.codigo))
        return res.status(401).json({mensaje: 'codigo incorrecto o vencido'})
    res.json({mensaje: 'codigo correcto'})
}

export const cambiarPassword = async(req,res) => {
    const correo = String(req.body.correo || '').trim().toLowerCase();
    const password = req.body.password;
    if(!password || password.length < 8)
        return res.json({mensaje: 'la contraseña debe tener minimo 8 caracteres'})
    if(!codigoValido(correo, req.body.codigo))
        return res.status(401).json({mensaje: 'codigo incorrecto o vencido'})
    const passwordEncriptada = await bcrypt.hash(password, 10);
    await Usuario.update({password: passwordEncriptada}, {where:{correo}});
    codigos.delete(correo);
    res.json({mensaje: 'contraseña actualizada'})
}
