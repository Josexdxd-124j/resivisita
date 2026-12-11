import {DataTypes} from 'sequelize';
import {sequelize} from '../config/bd.js';
export const Bitacora = sequelize.define('bitacora',
    {
        id:{
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        usuario:{
            type: DataTypes.STRING(100),
            allowNull: false
        },
        ip:{
            type: DataTypes.STRING(45),
            allowNull: false
        },
        evento:{
            type: DataTypes.STRING(100),
            allowNull: false
        },
        navegador:{
            type: DataTypes.STRING(100),
            allowNull: false
        },
        fecha:{
            type: DataTypes.DATE,
            allowNull: false
        }
    }
);
