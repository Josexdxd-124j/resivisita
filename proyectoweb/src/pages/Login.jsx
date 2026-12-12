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
    texto = texto + CARACTERES[azar(CARACTERES.length)];
  }
  return texto;
}

function dibujarCaptcha(canvas, texto) {
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f1f3f5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < texto.length; i++) {
    ctx.save();
    ctx.translate(20 + i * 30, 30 + azar(15));   
    ctx.rotate((Math.random() - 0.5) * 0.6);    
    ctx.font = 'bold 30px Arial';
    ctx.fillStyle = 'rgb(' + azar(120) + ',' + azar(120) + ',' + azar(120) + ')';
    ctx.fillText(texto[i], 0, 0);
    ctx.restore();
  }

  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgb(' + azar(200) + ',' + azar(200) + ',' + azar(200) + ')';
    ctx.beginPath();
    ctx.moveTo(azar(canvas.width), azar(canvas.height));
    ctx.lineTo(azar(canvas.width), azar(canvas.height));
    ctx.stroke();
  }

  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = 'rgb(' + azar(200) + ',' + azar(200) + ',' + azar(200) + ')';
    ctx.fillRect(azar(canvas.width), azar(canvas.height), 2, 2);
  }
}

function Login() {
  const navigate = useNavigate();

  // Datos que escribe la persona
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [respuesta, setRespuesta] = useState('');     
  const [captcha, setCaptcha] = useState(nuevoCaptcha()); 
  const canvasRef = useRef(null);           
  const [intentos, setIntentos] = useState(0);   
  const [segundosBloqueo, setSegundosBloqueo] = useState(0); 
  const [mensaje, setMensaje] = useState('');   

  const bloqueado = segundosBloqueo > 0;

  useEffect(() => {
    if (!bloqueado) return;
    const id = setInterval(() => {
      setSegundosBloqueo((s) => s - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [bloqueado]);

  useEffect(() => {
    dibujarCaptcha(canvasRef.current, captcha);
  }, [captcha]);

  const reiniciarCaptcha = () => {
    setCaptcha(nuevoCaptcha());
    setRespuesta('');
  };

  const manejarEnvio = async (e) => {
    e.preventDefault(); 
    if (bloqueado) return;

    if (correo.trim() === '' || password === '') {
      setMensaje('Completá todos los campos.');
      return;
    }
    if (!correo.includes('@')) {
      setMensaje('Ingresá un correo válido.');
      return;
    }

    if (respuesta.trim().toUpperCase() !== captcha) {
      setMensaje('La respuesta del CAPTCHA es incorrecta.');
      reiniciarCaptcha();
      return;
    }

    const encontrado = await iniciarSesion(correo.trim().toLowerCase(), password);

    if (encontrado !== null) {
      sessionStorage.setItem(
        'usuario',
        JSON.stringify({ nombre: encontrado.nombre, rol: encontrado.rol, correo: encontrado.correo })
      );
      await registrarEvento(encontrado.correo, 'Inicio de sesión');
      navigate(encontrado.rol === 'residente' ? '/areas' : '/residentes');
      return;
    }

    const nuevosIntentos = intentos + 1;
    const correoIntento = correo.trim().toLowerCase();
    if (nuevosIntentos >= MAX_INTENTOS) {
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
