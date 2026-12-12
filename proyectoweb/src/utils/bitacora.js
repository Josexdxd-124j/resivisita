
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const URL = API + '/bitacora';

const IP_SIMULADA = '190.129.12.34';

function detectarNavegador() {

  const ua = navigator.userAgent;

  let navegador = 'Otro';
  if (ua.includes('Edg/')) navegador = 'Edge';
  else if (ua.includes('OPR/')) navegador = 'Opera';
  else if (ua.includes('Firefox/')) navegador = 'Firefox';
  else if (ua.includes('Chrome/')) navegador = 'Chrome';
  else if (ua.includes('Safari/')) navegador = 'Safari';


  let sistema = 'otro sistema';
  if (ua.includes('Windows')) sistema = 'Windows';
  else if (ua.includes('Android')) sistema = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) sistema = 'iOS';
  else if (ua.includes('Mac')) sistema = 'macOS';
  else if (ua.includes('Linux')) sistema = 'Linux';


  return navegador + ' en ' + sistema;
}


export async function leerBitacora() {
  const respuesta = await axios.get(URL);
  return respuesta.data;
}

export async function registrarEvento(usuario, evento) {
  const registro = {
    usuario,
    ip: IP_SIMULADA,
    evento,
    navegador: detectarNavegador(),
    fecha: new Date().toISOString(), 
  };
  await axios.post(URL, registro);
}
