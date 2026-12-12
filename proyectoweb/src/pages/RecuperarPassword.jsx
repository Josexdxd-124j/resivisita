import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { solicitarCodigo, comprobarCodigo, cambiarPassword } from '../data/usuarios';
import { evaluarPassword } from '../utils/password';

const MINUTOS_VALIDEZ = 5;
const MAX_INTENTOS_CODIGO = 3;

function RecuperarPassword() {
  const navigate = useNavigate();

  const [paso, setPaso] = useState(1); 
  const [correo, setCorreo] = useState('');
  const [codigoIngresado, setCodigoIngresado] = useState(''); 
  const [intentosCodigo, setIntentosCodigo] = useState(0); 
  const [nueva, setNueva] = useState('');  
  const [confirmar, setConfirmar] = useState('');  
  const [error, setError] = useState('');    
  const [exito, setExito] = useState(false);    

  const fuerza = evaluarPassword(nueva);


  const pedirCodigo = async (e) => {
    e.preventDefault();

    const correoLimpio = correo.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      setError('Ingresá un correo válido.');
      return;
    }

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
    setPaso(2);
  };

  const verificarCodigo = async (e) => {
    e.preventDefault();

    const valido = await comprobarCodigo(correo, codigoIngresado.trim());

    if (valido) {
      setError('');
      setPaso(3);
      return;
    }

    const nuevos = intentosCodigo + 1;
    if (nuevos >= MAX_INTENTOS_CODIGO) {
      setPaso(1);
      setError('Demasiados intentos incorrectos. Pedí un código nuevo.');
    } else {
      setIntentosCodigo(nuevos);
      setError(`Código incorrecto o vencido. Intento ${nuevos} de ${MAX_INTENTOS_CODIGO}.`);
    }
    setCodigoIngresado('');
  };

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

    try {
      await cambiarPassword(correo, codigoIngresado.trim(), nueva);
    } catch {
      setError('El código venció. Pedí un código nuevo.');
      setPaso(1);
      return;
    }
    setError('');
    setExito(true);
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
