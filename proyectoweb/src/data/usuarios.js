// axios: librería que se comunica con el backend (hace las peticiones HTTP)
import axios from 'axios';

// URL del backend para los usuarios (la ruta /usuarios del backend)
const URL = 'http://localhost:3001/usuarios';

// Trae todos los usuarios desde la base de datos (GET): las cuentas de ejemplo y las registradas
// En el sistema real las contraseñas se guardan encriptadas (bcrypt) en el backend.
export async function obtenerUsuarios() {
  const respuesta = await axios.get(URL);
  return respuesta.data;
}

// Inicia sesión (POST /usuarios/login): el backend compara la contraseña con la encriptada
// Devuelve el usuario si las credenciales son correctas, o null si son incorrectas
export async function iniciarSesion(correo, password) {
  try {
    const respuesta = await axios.post(URL + '/login', { correo, password });
    return respuesta.data;
  } catch (error) {
    // 401 significa credenciales incorrectas; cualquier otro error se vuelve a lanzar
    if (error.response && error.response.status === 401) return null;
    throw error;
  }
}

// Crea un usuario nuevo desde la pantalla de Registro (POST)
export async function crearUsuario(usuario) {
  await axios.post(URL, usuario);
}

// URL del backend para recuperar la contraseña (la ruta /recuperar del backend)
const URL_RECUPERAR = 'http://localhost:3001/recuperar';

// PASO 1: pide al backend que genere el código y lo envíe por correo (POST)
export async function solicitarCodigo(correo) {
  await axios.post(URL_RECUPERAR + '/codigo', { correo });
}

// PASO 2: pregunta al backend si el código es correcto (POST). Devuelve true o false
export async function comprobarCodigo(correo, codigo) {
  try {
    await axios.post(URL_RECUPERAR + '/verificar', { correo, codigo });
    return true;
  } catch (error) {
    // 401 significa código incorrecto o vencido; cualquier otro error se vuelve a lanzar
    if (error.response && error.response.status === 401) return false;
    throw error;
  }
}

// PASO 3: guarda la contraseña nueva (el backend la encripta) si el código sigue siendo correcto (POST)
export async function cambiarPassword(correo, codigo, nueva) {
  await axios.post(URL_RECUPERAR + '/cambiar', { correo, codigo, password: nueva });
}
