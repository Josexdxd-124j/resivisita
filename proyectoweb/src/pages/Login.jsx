import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { iniciarSesion } from '../data/usuarios';
import { registrarEvento } from '../utils/bitacora';

const MAX_INTENTOS = 3;
const SEGUNDOS_BLOQUEO = 30;

const CARACTERES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function azar(max) {
  return Math.floor(Math.random() * max);
}

function nuevoCaptcha() {
  let texto = '';
  for (let i = 0; i < 5; i++) {
    // Elegimos una posición al azar y agregamos esa letra o número al texto
    texto = texto + CARACTERES[azar(CARACTERES.length)];
  }
  return texto;
}

function dibujarCaptcha(canvas, texto) {
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f1f3f5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Cada letra se dibuja con una inclinación y una altura distinta
  for (let i = 0; i < texto.length; i++) {
    ctx.save();
    ctx.translate(20 + i * 30, 30 + azar(15));   // posición de la letra
    ctx.rotate((Math.random() - 0.5) * 0.6);      // la inclina un poco
    ctx.font = 'bold 30px Arial';
    ctx.fillStyle = 'rgb(' + azar(120) + ',' + azar(120) + ',' + azar(120) + ')'; // color oscuro al azar
    ctx.fillText(texto[i], 0, 0);
    ctx.restore();
  }

  // 5 rayas que cruzan el texto
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgb(' + azar(200) + ',' + azar(200) + ',' + azar(200) + ')';
    ctx.beginPath();
    ctx.moveTo(azar(canvas.width), azar(canvas.height));
    ctx.lineTo(azar(canvas.width), azar(canvas.height));
    ctx.stroke();
  }

  // 40 puntitos al azar
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = 'rgb(' + azar(200) + ',' + azar(200) + ',' + azar(200) + ')';
    ctx.fillRect(azar(canvas.width), azar(canvas.height), 2, 2);
  }
}

// Pantalla de inicio de sesión
function Login() {
  const navigate = useNavigate();

  // Datos que escribe la persona
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [respuesta, setRespuesta] = useState('');      // respuesta del CAPTCHA
  const [captcha, setCaptcha] = useState(nuevoCaptcha()); // el texto del CAPTCHA (5 caracteres)
  const canvasRef = useRef(null);                  // referencia al <canvas> donde se dibuja
  const [intentos, setIntentos] = useState(0);         // intentos fallidos acumulados
  const [segundosBloqueo, setSegundosBloqueo] = useState(0); // segundos que faltan para desbloquear
  const [mensaje, setMensaje] = useState('');          // mensaje de error en pantalla

  // bloqueado es true mientras queden segundos de bloqueo
  const bloqueado = segundosBloqueo > 0;

  // Cuenta regresiva: solo corre mientras la cuenta está bloqueada
  useEffect(() => {
    if (!bloqueado) return;
    // Cada 1000 ms (1 segundo) restamos 1 al contador
    const id = setInterval(() => {
      setSegundosBloqueo((s) => s - 1);
    }, 1000);
    // Al terminar, se detiene el reloj
    return () => clearInterval(id);
  }, [bloqueado]);

  // Cada vez que cambia el texto del CAPTCHA, se vuelve a dibujar en el canvas
  useEffect(() => {
    dibujarCaptcha(canvasRef.current, captcha);
  }, [captcha]);

  // Genera un CAPTCHA nuevo y limpia la respuesta anterior
  const reiniciarCaptcha = () => {
    setCaptcha(nuevoCaptcha());
    setRespuesta('');
  };

  // Se ejecuta al presionar "Ingresar" (async porque consulta al backend)
  const manejarEnvio = async (e) => {
    e.preventDefault(); // evita que la página se recargue
    if (bloqueado) return;

    // 1. Validaciones de los campos
    if (correo.trim() === '' || password === '') {
      setMensaje('Completá todos los campos.');
      return;
    }
    if (!correo.includes('@')) {
      setMensaje('Ingresá un correo válido.');
      return;
    }

    // 2. CAPTCHA: lo escrito debe ser igual al texto de la imagen (sin importar mayúsculas o minúsculas)
    if (respuesta.trim().toUpperCase() !== captcha) {
      setMensaje('La respuesta del CAPTCHA es incorrecta.');
      reiniciarCaptcha();
      return;
    }

    // 3. Credenciales: le preguntamos al backend (await espera la respuesta)
    // encontrado es el usuario si los datos son correctos, o null si no lo son
    const encontrado = await iniciarSesion(correo.trim().toLowerCase(), password);

    if (encontrado !== null) {
      // Guardamos los datos de la sesión (se borran al cerrar la pestaña)
      sessionStorage.setItem(
        'usuario',
        JSON.stringify({ nombre: encontrado.nombre, rol: encontrado.rol, correo: encontrado.correo })
      );
      await registrarEvento(encontrado.correo, 'Inicio de sesión');
      // El residente va a Áreas comunes; los demás a Residentes
      navigate(encontrado.rol === 'residente' ? '/areas' : '/residentes');
      return;
    }

    // 4. Credenciales incorrectas: contar el intento
    const nuevosIntentos = intentos + 1;
    const correoIntento = correo.trim().toLowerCase();
    if (nuevosIntentos >= MAX_INTENTOS) {
      // Llegó al máximo: se bloquea
      await registrarEvento(correoIntento, 'Cuenta bloqueada (3 intentos fallidos)');
      setSegundosBloqueo(SEGUNDOS_BLOQUEO);
      setIntentos(0);
      setMensaje('');
    } else {
      await registrarEvento(correoIntento, 'Intento fallido ' + nuevosIntentos + ' de ' + MAX_INTENTOS);
      setIntentos(nuevosIntentos);
      setMensaje(`Credenciales incorrectas. Intento ${nuevosIntentos} de ${MAX_INTENTOS}.`);
    }
    setPassword('');
    reiniciarCaptcha();
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="card shadow">
            <div className="card-body p-4">
              <h2 className="text-center mb-1">ResiVisita</h2>
              <p className="text-center text-muted mb-4">Iniciar sesión</p>

              {/* Aviso de bloqueo con los segundos que faltan */}
              {bloqueado && (
                <div className="alert alert-danger">
                  Demasiados intentos fallidos. Intentá de nuevo en {segundosBloqueo} segundos.
                </div>
              )}
              {/* Mensaje de error normal */}
              {!bloqueado && mensaje && (
                <div className="alert alert-warning">{mensaje}</div>
              )}

              <form onSubmit={manejarEnvio} noValidate>
                <div className="mb-3">
                  <label className="form-label">Correo</label>
                  <input
                    type="email"
                    className="form-control"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    disabled={bloqueado}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={bloqueado}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Escribí las letras y números de la imagen</label>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    {/* Imagen del CAPTCHA (se dibuja con la función dibujarCaptcha) */}
                    <canvas ref={canvasRef} width={180} height={60} className="border rounded"></canvas>
                    {/* Botón para cambiar a otro CAPTCHA si no se entiende */}
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={reiniciarCaptcha}
                      disabled={bloqueado}
                    >
                      Cambiar
                    </button>
                  </div>
                  <input
                    type="text"
                    className="form-control"
                    maxLength={5}
                    autoComplete="off"
                    value={respuesta}
                    onChange={(e) => setRespuesta(e.target.value)}
                    disabled={bloqueado}
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={bloqueado}>
                  Ingresar
                </button>
              </form>

              <div className="d-flex justify-content-between mt-3">
                <Link to="/registro">Crear cuenta</Link>
                <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
