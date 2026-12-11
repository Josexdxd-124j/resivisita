import { Reserva } from '../Modelos/reservaModelo.js';
import { check,validationResult } from 'express-validator';
export const obtReservas = async(req,res) => {
    const reservas = await Reserva.findAll();
    res.json(reservas);
}
export const obtReserva = async(req,res) => {
    const id = req.params.id
    const reserva = await Reserva.findByPk(id);
    if(!reserva){
        res.json({error: 'la reserva no existe'})
    }else{
        res.json(reserva)
    }
}
export const insertaReserva = async(req,res) => {
    await check ('area')
        .notEmpty()
        .withMessage('El area no puede ir vacia')
        .run(req);
    await check ('fecha')
        .isISO8601()
        .withMessage('Fecha no valida')
        .run(req);
    await check ('residente')
        .notEmpty()
        .withMessage('El residente no puede ir vacio')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    const ocupada = await Reserva.findOne({where:{area: req.body.area, fecha: req.body.fecha, estado: 'activa'}});
    if(ocupada)
        return res.json({mensaje: 'esa fecha ya esta ocupada para ' + req.body.area})
    const reserva = await Reserva.create(req.body);
    res.json(reserva)
}
export const actualizaReserva = async(req,res) => {
    const id = req.params.id
    const reserva = await Reserva.findByPk(id);
    await check ('area')
        .notEmpty()
        .withMessage('El area no puede ir vacia')
        .run(req);
    await check ('fecha')
        .isISO8601()
        .withMessage('Fecha no valida')
        .run(req);
    await check ('residente')
        .notEmpty()
        .withMessage('El residente no puede ir vacio')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    if(!reserva)
        return res.json({mensaje: 'reserva no encontrada'})
    const reservaAct = await Reserva.update(req.body, {where:{id}});
    res.json(reserva)
}
export const eliminaReserva = async(req,res) => {
    const id = req.params.id
    const reserva = await Reserva.findByPk(id);
    if(!reserva)
        return res.json({mensaje: 'reserva no encontrada'})
    await Reserva.destroy({where:{id}});
    res.json(reserva)
}
