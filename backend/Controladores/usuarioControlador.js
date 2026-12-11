import { Usuario } from '../Modelos/usuarioModelo.js';
import { check,validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
export const obtUsuarios = async(req,res) => {
    const usuarios = await Usuario.findAll({attributes: {exclude: ['password']}});
    res.json(usuarios);
}
export const obtUsuario = async(req,res) => {
    const id = req.params.id
    const usuario = await Usuario.findByPk(id, {attributes: {exclude: ['password']}});
    if(!usuario){
        res.json({error: 'el usuario no existe'})
    }else{
        res.json(usuario)
    }
}
export const insertaUsuario = async(req,res) => {
    await check ('nombre')
        .notEmpty()
        .withMessage('El nombre no puede ir vacio')
        .run(req);
    await check ('correo')
        .isEmail()
        .withMessage('Correo no valido')
        .run(req);
    await check ('password')
        .notEmpty()
        .withMessage('La contraseña no puede ir vacia')
        .run(req);
    await check ('rol')
        .isIn(['administrador','portero','residente'])
        .withMessage('Rol no valido')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    // Encriptamos la contraseña con bcrypt antes de guardarla (10 = nivel de seguridad del cifrado)
    req.body.password = await bcrypt.hash(req.body.password, 10);
    const usuario = await Usuario.create(req.body);
    // Copiamos el usuario y le quitamos la contraseña antes de responder
    const respuesta = usuario.toJSON();
    delete respuesta.password;
    res.json(respuesta)
}
export const actualizaUsuario = async(req,res) => {
    const id = req.params.id
    const usuario = await Usuario.findByPk(id, {attributes: {exclude: ['password']}});
    await check ('nombre')
        .notEmpty()
        .withMessage('El nombre no puede ir vacio')
        .run(req);
    await check ('correo')
        .isEmail()
        .withMessage('Correo no valido')
        .run(req);
    await check ('password')
        .notEmpty()
        .withMessage('La contraseña no puede ir vacia')
        .run(req);
    await check ('rol')
        .isIn(['administrador','portero','residente'])
        .withMessage('Rol no valido')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    if(!usuario)
        return res.json({mensaje: 'usuario no encontrado'})
    // La contraseña nueva también se encripta antes de guardarla
    req.body.password = await bcrypt.hash(req.body.password, 10);
    const usuarioAct = await Usuario.update(req.body, {where:{id}});
    res.json(usuario)
}
export const eliminaUsuario = async(req,res) => {
    const id = req.params.id
    const usuario = await Usuario.findByPk(id, {attributes: {exclude: ['password']}});
    if(!usuario)
        return res.json({mensaje: 'usuario no encontrado'})
    await Usuario.destroy({where:{id}});
    res.json(usuario)
}

export const loginUsuario = async(req,res) => {
    const { correo, password } = req.body;
    if(!correo || !password)
        return res.status(401).json({mensaje: 'credenciales incorrectas'})
    const usuario = await Usuario.findOne({where:{correo}});
    // bcrypt.compare devuelve true si la contraseña escrita coincide con la encriptada
    if(!usuario || !(await bcrypt.compare(password, usuario.password)))
        return res.status(401).json({mensaje: 'credenciales incorrectas'})
    // Respondemos con los datos del usuario, sin la contraseña
    const respuesta = usuario.toJSON();
    delete respuesta.password;
    res.json(respuesta)
}
