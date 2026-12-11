import { Bitacora } from '../Modelos/bitacoraModelo.js';
import { check,validationResult } from 'express-validator';
export const obtBitacoras = async(req,res) => {
    const bitacoras = await Bitacora.findAll({order: [['fecha','DESC']]});
    res.json(bitacoras);
}
export const insertaBitacora = async(req,res) => {
    await check ('usuario')
        .notEmpty()
        .withMessage('El usuario no puede ir vacio')
        .run(req);
    await check ('evento')
        .notEmpty()
        .withMessage('El evento no puede ir vacio')
        .run(req);
    const errores = validationResult(req);
    if(!errores.isEmpty())
        return res.json({mensaje : errores.array()})
    const bitacora = await Bitacora.create(req.body);
    res.json(bitacora)
}
