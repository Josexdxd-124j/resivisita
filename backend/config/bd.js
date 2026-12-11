import {Sequelize} from 'sequelize';
export const sequelize = new Sequelize('resivisita', 'root', '', {
    host: 'localhost',
    dialect: 'mysql',
    define: {
        timestamps: false
    },
});
export const conectaDB = async () => {
    try{
        await sequelize.authenticate();
        console.log('Conectado con MySQL');
        await sequelize.sync();
        console.log('Modelo sincronizado');
    }catch(error){
        console.log('Error de conexion');
        process.exit(1);
    }
}
