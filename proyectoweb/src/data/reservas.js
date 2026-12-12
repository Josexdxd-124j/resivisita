import axios from 'axios';
const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const URL = API + '/reservas';

export const areas = ['Salón de eventos', 'Terraza', 'Parrillero'];

export function hoy() {

  const d = new Date();

  const dos = (n) => String(n).padStart(2, '0');

  return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
}

export function estadoReserva(r) {
  if (r.estado === 'cancelada') return 'cancelada';
  if (r.fecha < hoy()) return 'realizada';
  return 'activa';
}

export async function obtenerReservas() {
  const respuesta = await axios.get(URL);
  return respuesta.data;
}

export async function crearReserva(reserva) {
  await axios.post(URL, reserva);
}

export async function actualizarReserva(id, reserva) {
  await axios.patch(URL + '/' + id, reserva);
}
