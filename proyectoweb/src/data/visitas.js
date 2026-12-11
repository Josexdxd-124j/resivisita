import axios from 'axios';

const URL = 'http://localhost:3001/visitas';

export async function obtenerVisitas() {
  const respuesta = await axios.get(URL);
  return respuesta.data;
}

export async function crearVisita(visita) {
  await axios.post(URL, visita);
}

export async function actualizarVisita(id, visita) {
  await axios.patch(URL + '/' + id, visita);
}
