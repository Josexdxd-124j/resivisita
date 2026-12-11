import { Residente } from '../Modelos/residenteModelo.js';
import { check,validationResult } from 'express-validator';
export const obtResidentes = async(req,res) => {
    const residentes = await Residente.findAll();
    res.json(residentes);
}
export const obtResidente = async(req,res) => {
    const id = req.params.id
    const residente = await Residente.findByPk(id);
    if(!residente){
        res.json({error: 'el residente no existe'})
    }else{
        res.json(residente)
    }
}
export const insertaResidente = async(req,res) => {
    await check ('departamento')
        .notEmpty()
        .withMessage('El departamento no puede ir vacio')
        .run(req);
    await check ('nombre')
        .isLength({min:3})
        .withMessage('El nombre debe tener minimo 3 letras')
        .run(req);
    await check ('telefono')
        .matches(/^[67]\d{7}$/)
        .withMessage('Celular de 8 digitos que empiece con 6 o 7')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    const residente = await Residente.create(req.body);
    res.json(residente)
}
export const actualizaResidente = async(req,res) => {
    const id = req.params.id
    const residente = await Residente.findByPk(id);
    await check ('departamento')
        .notEmpty()
        .withMessage('El departamento no puede ir vacio')
        .run(req);
    await check ('nombre')
        .isLength({min:3})
        .withMessage('El nombre debe tener minimo 3 letras')
        .run(req);
    await check ('telefono')
        .matches(/^[67]\d{7}$/)
        .withMessage('Celular de 8 digitos que empiece con 6 o 7')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    if(!residente)
        return res.json({mensaje: 'residente no encontrado'})
    const residenteAct = await Residente.update(req.body, {where:{id}});
    res.json(residente)
}
export const eliminaResidente = async(req,res) => {
    const id = req.params.id
    const residente = await Residente.findByPk(id);
    if(!residente)
        return res.json({mensaje: 'residente no encontrado'})
    await Residente.destroy({where:{id}});
    res.json(residente)
}
