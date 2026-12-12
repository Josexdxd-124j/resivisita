import {Sequelize} from 'sequelize';
export const sequelize = new Sequelize(
    process.env.DB_NAME || 'resivisita',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        dialectOptions: process.env.DB_SSL === 'true'
            ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }
            : {},
        define: {
            timestamps: false
        },
    }
);
export const conectaDB = async () => {
    try{
        await sequelize.authenticate();
        console.log('Conectado con MySQL');
        await sequelize.sync();
        console.log('Modelo sincronizado');
    }catch(error){
        console.log('Error de conexion', error.message);
        process.exit(1);
    }
}
