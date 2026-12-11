import {DataTypes} from 'sequelize';
import {sequelize} from '../config/bd.js';
export const Residente = sequelize.define('residentes',
    {
        id:{
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        departamento:{
            type: DataTypes.STRING(10),
            allowNull: false
        },
        nombre:{
            type: DataTypes.STRING(100),
            allowNull: false
        },
        telefono:{
            type: DataTypes.STRING(8),
            allowNull: false
        },
        activo:{
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    }
);
