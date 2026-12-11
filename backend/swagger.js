// Documentación de la API en formato OpenAPI (es lo que muestra Swagger en /api-docs)

// Esquemas: los campos de cada tabla (el id lo crea la base de datos, por eso es solo de lectura)
const esquemas = {
    Usuario: {
        type: 'object',
        required: ['nombre', 'correo', 'password', 'rol'],
        properties: {
            id: { type: 'integer', readOnly: true, example: 1 },
            nombre: { type: 'string', example: 'Administrador' },
            correo: { type: 'string', example: 'admin@resivisita.com' },
            password: { type: 'string', writeOnly: true, example: 'Admin123!' },
            rol: { type: 'string', enum: ['administrador', 'portero', 'residente'] },
            departamento: { type: 'string', example: '101' },
            cuentaCreada: { type: 'boolean', example: false }
        }
    },
    Residente: {
        type: 'object',
        required: ['departamento', 'nombre', 'telefono'],
        properties: {
            id: { type: 'integer', readOnly: true, example: 1 },
            departamento: { type: 'string', example: '101' },
            nombre: { type: 'string', example: 'María Fernández' },
            telefono: { type: 'string', example: '71234567' },
            activo: { type: 'boolean', example: true }
        }
    },
    Visita: {
        type: 'object',
        required: ['visitante', 'documento', 'departamento', 'entrada'],
        properties: {
            id: { type: 'integer', readOnly: true, example: 1 },
            visitante: { type: 'string', example: 'Luis Mamani' },
            documento: { type: 'string', example: '6543210' },
            departamento: { type: 'string', example: '101' },
            entrada: { type: 'string', format: 'date-time', example: '2026-12-08T15:30:00' },
            salida: { type: 'string', format: 'date-time', nullable: true }
        }
    },
    Reserva: {
        type: 'object',
        required: ['area', 'fecha', 'residente', 'origen'],
        properties: {
            id: { type: 'integer', readOnly: true, example: 1 },
            area: { type: 'string', example: 'Terraza' },
            fecha: { type: 'string', format: 'date', example: '2026-12-20' },
            residente: { type: 'string', example: 'María Fernández' },
            correo: { type: 'string', nullable: true },
            departamento: { type: 'string', example: '101' },
            origen: { type: 'string', example: 'personal' },
            estado: { type: 'string', example: 'activa' }
        }
    },
    Bitacora: {
        type: 'object',
        required: ['usuario', 'ip', 'evento', 'navegador', 'fecha'],
        properties: {
            id: { type: 'integer', readOnly: true, example: 1 },
            usuario: { type: 'string', example: 'admin@resivisita.com' },
            ip: { type: 'string', example: '190.129.12.34' },
            evento: { type: 'string', example: 'Inicio de sesión' },
            navegador: { type: 'string', example: 'Chrome en Windows' },
            fecha: { type: 'string', format: 'date-time', example: '2026-12-08T18:00:00' }
        }
    }
};

// Parámetro de la URL: el id del registro (para /residentes/{id}, etc.)
const parametroId = {
    name: 'id', in: 'path', required: true, schema: { type: 'integer' }
};

// Cuerpo de las peticiones POST y PATCH: el JSON que se envía
function cuerpo(esquema) {
    return {
        required: true,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/' + esquema } } }
    };
}

// Respuesta 200 con un registro (o una lista de registros)
function respuesta(descripcion, esquema, lista) {
    const schema = { $ref: '#/components/schemas/' + esquema };
    return {
        '200': {
            description: descripcion,
            content: { 'application/json': { schema: lista ? { type: 'array', items: schema } : schema } }
        }
    };
}

// Arma las rutas de una tabla: GET lista, POST, GET uno, PATCH y DELETE
function crud(ruta, etiqueta, esquema) {
    return {
        ['/' + ruta]: {
            get: { tags: [etiqueta], summary: 'Listar ' + ruta, responses: respuesta('Lista de ' + ruta, esquema, true) },
            post: { tags: [etiqueta], summary: 'Crear en ' + ruta, requestBody: cuerpo(esquema), responses: respuesta('Registro creado', esquema) }
        },
        ['/' + ruta + '/{id}']: {
            get: { tags: [etiqueta], summary: 'Ver uno', parameters: [parametroId], responses: respuesta('Registro encontrado', esquema) },
            patch: { tags: [etiqueta], summary: 'Actualizar (también sirve para la baja lógica)', parameters: [parametroId], requestBody: cuerpo(esquema), responses: respuesta('Registro actualizado', esquema) },
            delete: { tags: [etiqueta], summary: 'Eliminar definitivamente', parameters: [parametroId], responses: respuesta('Registro eliminado', esquema) }
        }
    };
}

// La documentación completa de la API
export const documentacion = {
    openapi: '3.0.0',
    info: {
        title: 'API de ResiVisita',
        version: '1.0.0',
        description: 'API del sistema de control de visitas y reservas de un edificio. ' +
            'Baja lógica: en residentes se usa PATCH con activo = false; en reservas, PATCH con estado = "cancelada".'
    },
    servers: [{ url: 'http://localhost:3001' }],
    paths: Object.assign(
        {},
        crud('usuarios', 'Usuarios', 'Usuario'),
        crud('residentes', 'Residentes', 'Residente'),
        crud('visitas', 'Visitas', 'Visita'),
        crud('reservas', 'Reservas', 'Reserva'),
        // Inicio de sesión: el backend compara la contraseña con la encriptada (bcrypt)
        {
            '/usuarios/login': {
                post: {
                    tags: ['Usuarios'],
                    summary: 'Iniciar sesión',
                    requestBody: {
                        required: true,
                        content: { 'application/json': { schema: {
                            type: 'object',
                            required: ['correo', 'password'],
                            properties: {
                                correo: { type: 'string', example: 'admin@resivisita.com' },
                                password: { type: 'string', example: 'Admin123!' }
                            }
                        } } }
                    },
                    responses: Object.assign(respuesta('Datos del usuario (sin contraseña)', 'Usuario'), {
                        '401': { description: 'Credenciales incorrectas' }
                    })
                }
            }
        },
        // Recuperar contraseña: el código llega por correo y vale 5 minutos
        {
            '/recuperar/codigo': { post: { tags: ['Recuperar contraseña'], summary: 'Paso 1: enviar el código por correo',
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['correo'], properties: { correo: { type: 'string', example: 'residente@resivisita.com' } } } } } },
                responses: { '200': { description: 'Código enviado (si el correo está registrado)' }, '500': { description: 'No se pudo enviar el correo' } } } },
            '/recuperar/verificar': { post: { tags: ['Recuperar contraseña'], summary: 'Paso 2: comprobar el código',
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['correo', 'codigo'], properties: { correo: { type: 'string' }, codigo: { type: 'string', example: '123456' } } } } } },
                responses: { '200': { description: 'Código correcto' }, '401': { description: 'Código incorrecto o vencido' } } } },
            '/recuperar/cambiar': { post: { tags: ['Recuperar contraseña'], summary: 'Paso 3: guardar la contraseña nueva (encriptada)',
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['correo', 'codigo', 'password'], properties: { correo: { type: 'string' }, codigo: { type: 'string', example: '123456' }, password: { type: 'string', example: 'Nueva123!' } } } } } },
                responses: { '200': { description: 'Contraseña actualizada' }, '401': { description: 'Código incorrecto o vencido' } } } }
        },
        // La bitácora es de solo lectura: solo tiene GET lista y POST
        {
            '/bitacora': {
                get: { tags: ['Bitácora'], summary: 'Listar la bitácora', responses: respuesta('Lista de eventos', 'Bitacora', true) },
                post: { tags: ['Bitácora'], summary: 'Registrar un evento', requestBody: cuerpo('Bitacora'), responses: respuesta('Evento registrado', 'Bitacora') }
            }
        }
    ),
    components: { schemas: esquemas }
};
