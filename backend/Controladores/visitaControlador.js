import { Visita } from '../Modelos/visitaModelo.js';
import { check,validationResult } from 'express-validator';
export const obtVisitas = async(req,res) => {
    const visitas = await Visita.findAll();
    res.json(visitas);
}
export const obtVisita = async(req,res) => {
    const id = req.params.id
    const visita = await Visita.findByPk(id);
    if(!visita){
        res.json({error: 'la visita no existe'})
    }else{
        res.json(visita)
    }
}
export const insertaVisita = async(req,res) => {
    await check ('visitante')
        .isLength({min:3})
        .withMessage('El nombre debe tener minimo 3 letras')
        .run(req);
    await check ('documento')
        .matches(/^\d{5,10}$/)
        .withMessage('Carnet con solo numeros (5 a 10 digitos)')
        .run(req);
    await check ('departamento')
        .notEmpty()
        .withMessage('El departamento no puede ir vacio')
        .run(req);
    await check ('entrada')
        .notEmpty()
        .withMessage('La entrada no puede ir vacia')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    const visita = await Visita.create(req.body);
    res.json(visita)
}
export const actualizaVisita = async(req,res) => {
    const id = req.params.id
    const visita = await Visita.findByPk(id);
    await check ('visitante')
        .isLength({min:3})
        .withMessage('El nombre debe tener minimo 3 letras')
        .run(req);
    await check ('documento')
        .matches(/^\d{5,10}$/)
        .withMessage('Carnet con solo numeros (5 a 10 digitos)')
        .run(req);
    await check ('departamento')
        .notEmpty()
        .withMessage('El departamento no puede ir vacio')
        .run(req);
    await check ('entrada')
        .notEmpty()
        .withMessage('La entrada no puede ir vacia')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    if(!visita)
        return res.json({mensaje: 'visita no encontrada'})
    const visitaAct = await Visita.update(req.body, {where:{id}});
    res.json(visita)
}
export const eliminaVisita = async(req,res) => {
    const id = req.params.id
    const visita = await Visita.findByPk(id);
    if(!visita)
        return res.json({mensaje: 'visita no encontrada'})
    await Visita.destroy({where:{id}});
    res.json(visita)
}
