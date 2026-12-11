
import axios from 'axios';

const URL = 'http://localhost:3001/residentes';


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
