import {DataTypes} from 'sequelize';
import {sequelize} from '../config/bd.js';
export const Visita = sequelize.define('visitas',
    {
        id:{
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        visitante:{
            type: DataTypes.STRING(100),
            allowNull: false
        },
        documento:{
            type: DataTypes.STRING(10),
            allowNull: false
        },
        departamento:{
            type: DataTypes.STRING(10),
            allowNull: false
        },
        entrada:{
            type: DataTypes.DATE,
            allowNull: false
        },
        salida:{
            type: DataTypes.DATE,
            allowNull: true
        }
    }
);
