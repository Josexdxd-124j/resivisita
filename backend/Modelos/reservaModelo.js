import {DataTypes} from 'sequelize';
import {sequelize} from '../config/bd.js';
export const Reserva = sequelize.define('reservas',
    {
        id:{
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        area:{
            type: DataTypes.STRING(50),
            allowNull: false
        },
        fecha:{
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        residente:{
            type: DataTypes.STRING(100),
            allowNull: false
        },
        correo:{
            type: DataTypes.STRING(100),
            allowNull: true
        },
        departamento:{
            type: DataTypes.STRING(10),
            allowNull: true
        },
        origen:{
            type: DataTypes.STRING(20),
            allowNull: false
        },
        estado:{
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: 'activa'
        }
    }
);
