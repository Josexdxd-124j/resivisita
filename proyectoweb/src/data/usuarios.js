import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const URL = API + '/usuarios';

export async function obtenerUsuarios() {
  const respuesta = await axios.get(URL);
  return respuesta.data;
}

export async function iniciarSesion(correo, password) {
  try {
    const respuesta = await axios.post(URL + '/login', { correo, password });
    return respuesta.data;
  } catch (error) {
    if (error.response && error.response.status === 401) return null;
    throw error;
  }
}

export async function crearUsuario(usuario) {
  await axios.post(URL, usuario);
}

const URL_RECUPERAR = API + '/recuperar';

export async function solicitarCodigo(correo) {
  await axios.post(URL_RECUPERAR + '/codigo', { correo });
}

export async function comprobarCodigo(correo, codigo) {
  try {
    await axios.post(URL_RECUPERAR + '/verificar', { correo, codigo });
    return true;
  } catch (error) {
    if (error.response && error.response.status === 401) return false;
    throw error;
  }
}

export async function cambiarPassword(correo, codigo, nueva) {
  await axios.post(URL_RECUPERAR + '/cambiar', { correo, codigo, password: nueva });
}
