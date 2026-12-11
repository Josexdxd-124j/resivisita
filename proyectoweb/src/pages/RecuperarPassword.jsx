import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// solicitarCodigo: el backend envía el código por correo | comprobarCodigo: revisa el código
// cambiarPassword: guarda la clave nueva en la base de datos
import { solicitarCodigo, comprobarCodigo, cambiarPassword } from '../data/usuarios';
// evaluarPassword: mide qué tan fuerte es la contraseña
import { evaluarPassword } from '../utils/password';

// Minutos que dura el código antes de vencer
const MINUTOS_VALIDEZ = 5;
// Intentos permitidos para escribir el código
const MAX_INTENTOS_CODIGO = 3;

// Pantalla para recuperar la contraseña en 3 pasos
function RecuperarPassword() {
  const navigate = useNavigate();

  const [paso, setPaso] = useState(1); // 1 = correo, 2 = código, 3 = nueva contraseña
  const [correo, setCorreo] = useState('');
  const [codigoIngresado, setCodigoIngresado] = useState(''); // lo que escribe la persona
  const [intentosCodigo, setIntentosCodigo] = useState(0);    // intentos fallidos con el código
  const [nueva, setNueva] = useState('');                     // contraseña nueva
  const [confirmar, setConfirmar] = useState('');             // repetir contraseña nueva
  const [error, setError] = useState('');                     // mensaje de error
  const [exito, setExito] = useState(false);                  // true cuando se guardó la contraseña

  // fuerza: nivel de seguridad de la contraseña nueva
  const fuerza = evaluarPassword(nueva);

  // PASO 1: pedir el código (async porque consulta al backend)
  const pedirCodigo = async (e) => {
    e.preventDefault();

    const correoLimpio = correo.trim().toLowerCase();
    // Validamos el formato del correo con una expresión regular
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      setError('Ingresá un correo válido.');
      return;
    }

    // El backend genera el código de 6 dígitos y lo envía por correo (el código nunca llega a esta pantalla)
    try {
      await solicitarCodigo(correoLimpio);
    } catch {
      setError('No se pudo enviar el correo. Intentá de nuevo.');
      return;
    }

    setCorreo(correoLimpio);
    setError('');
    setIntentosCodigo(0);
    setCodigoIngresado('');
    setPaso(2); // se avanza igual exista o no el correo (así no se revela qué correos existen)
  };

  // PASO 2: verificar el código (async porque lo revisa el backend)
  const verificarCodigo = async (e) => {
    e.preventDefault();

    // valido: true si el backend dice que el código es correcto y no venció
    const valido = await comprobarCodigo(correo, codigoIngresado.trim());

    if (valido) {
      setError('');
      setPaso(3);
      return;
    }

    const nuevos = intentosCodigo + 1;
    if (nuevos >= MAX_INTENTOS_CODIGO) {
      // Demasiados errores: hay que pedir un código nuevo
      setPaso(1);
      setError('Demasiados intentos incorrectos. Pedí un código nuevo.');
    } else {
      setIntentosCodigo(nuevos);
      setError(`Código incorrecto o vencido. Intento ${nuevos} de ${MAX_INTENTOS_CODIGO}.`);
    }
    setCodigoIngresado('');
  };

  // PASO 3: guardar la nueva contraseña (async porque la guarda en el backend)
  const guardarNueva = async (e) => {
    e.preventDefault();

    if (nueva === '') {
      setError('Ingresá una contraseña.');
      return;
    }
    if (fuerza.nivel === 'Débil') {
      setError('La contraseña es muy débil. Usá 8 o más caracteres, mayúsculas, números y símbolos.');
      return;
    }
    if (nueva !== confirmar) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    // Enviamos al backend el correo, el código y la contraseña nueva (el backend la encripta)
    try {
      await cambiarPassword(correo, codigoIngresado.trim(), nueva);
    } catch {
      setError('El código venció. Pedí un código nuevo.');
      setPaso(1);
      return;
    }
    setError('');
    setExito(true);
    // Después de 2 segundos volvemos al login
    setTimeout(() => navigate('/'), 2000);
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="card shadow">
            <div className="card-body p-4">
              <h2 className="text-center mb-1">ResiVisita</h2>
              <p className="text-center text-muted mb-4">
                Recuperar contraseña (paso {paso} de 3)
              </p>

              {error && <div className="alert alert-warning">{error}</div>}
              {exito && (
                <div className="alert alert-success">
                  Contraseña actualizada. Te llevamos al inicio de sesión...
                </div>
              )}

              {/* Formulario del paso 1: correo */}
              {paso === 1 && (
                <form onSubmit={pedirCodigo} noValidate>
                  <div className="mb-3">
                    <label className="form-label">Correo de tu cuenta</label>
                    <input
                      type="email"
                      className="form-control"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary w-100">
                    Enviar código
                  </button>
                </form>
              )}

              {/* Formulario del paso 2: código */}
              {paso === 2 && (
                <form onSubmit={verificarCodigo} noValidate>
                  <p>
                    Si el correo está registrado, enviamos un código de 6 dígitos al correo
                    del administrador del sistema. Vale {MINUTOS_VALIDEZ} minutos.
                  </p>

                  <div className="mb-3">
                    <label className="form-label">Código de 6 dígitos</label>
                    <input
                      type="text"
                      className="form-control"
                      maxLength={6}
                      value={codigoIngresado}
                      onChange={(e) => setCodigoIngresado(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary w-100">
                    Verificar código
                  </button>
                </form>
              )}

              {/* Formulario del paso 3: contraseña nueva */}
              {paso === 3 && (
                <form onSubmit={guardarNueva} noValidate>
                  <div className="mb-3">
                    <label className="form-label">Nueva contraseña</label>
                    <input
                      type="password"
                      className="form-control"
                      value={nueva}
                      onChange={(e) => setNueva(e.target.value)}
                      disabled={exito}
                    />
                    {/* Barra de seguridad de la contraseña */}
                    {nueva !== '' && (
                      <div className="mt-2">
                        <div className="progress" style={{ height: '8px' }}>
                          <div
                            className={'progress-bar bg-' + fuerza.color}
                            style={{ width: fuerza.porcentaje + '%' }}
                          ></div>
                        </div>
                        <small className={'text-' + fuerza.color}>
                          Seguridad: {fuerza.nivel}
                        </small>
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Confirmar contraseña</label>
                    <input
                      type="password"
                      className="form-control"
                      value={confirmar}
                      onChange={(e) => setConfirmar(e.target.value)}
                      disabled={exito}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary w-100" disabled={exito}>
                    Guardar contraseña
                  </button>
                </form>
              )}

              <p className="text-center mt-3 mb-0">
                <Link to="/">Volver al inicio de sesión</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecuperarPassword;
