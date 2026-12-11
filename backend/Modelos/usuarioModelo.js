import {DataTypes} from 'sequelize';
import {sequelize} from '../config/bd.js';
export const Usuario = sequelize.define('usuarios',
    {
        id:{
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nombre:{
            type: DataTypes.STRING(100),
            allowNull: false
        },
        correo:{
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        password:{
            type: DataTypes.STRING(100),
            allowNull: false
        },
        rol:{
            type: DataTypes.STRING(20),
            allowNull: false
        },
        departamento:{
            type: DataTypes.STRING(10),
            allowNull: true
        },
        cuentaCreada:{
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    }
);
