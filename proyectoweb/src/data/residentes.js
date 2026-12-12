import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const URL = API + '/residentes';

export async function obtenerResidentes() {
  const respuesta = await axios.get(URL);
  return respuesta.data;
}

export async function crearResidente(residente) {
  await axios.post(URL, residente);
}

export async function actualizarResidente(id, residente) {
  await axios.patch(URL + '/' + id, residente);
}
