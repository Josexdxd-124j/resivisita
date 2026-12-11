import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { obtenerUsuarios, crearUsuario } from '../data/usuarios';
import { evaluarPassword } from '../utils/password';
import { obtenerResidentes } from '../data/residentes';

function Registro() {
  const navigate = useNavigate();

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [departamento, setDepartamento] = useState('');
  const [password, setPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [errores, setErrores] = useState({}); 
  const [exito, setExito] = useState(false);  

  const fuerza = evaluarPassword(password);

  const validar = async () => {
    const e = {};
    const usuariosBD = await obtenerUsuarios();
    const residentesBD = await obtenerResidentes();

    if (nombre.trim().length < 3) {
      e.nombre = 'Ingresá tu nombre completo (mínimo 3 letras).';
    }

    const correoLimpio = correo.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      e.correo = 'Ingresá un correo válido.';
    } else if (usuariosBD.some((u) => u.correo === correoLimpio)) {
      e.correo = 'Ese correo ya está registrado.';
    }

    const depto = departamento.trim();
    if (depto === '') {
      e.departamento = 'Ingresá tu número de departamento.';
    } else if (!residentesBD.some((r) => r.activo && r.departamento === depto)) {
      e.departamento = 'Ese departamento no está registrado. Pedile al administrador que lo cree primero.';
    }

    if (password === '') {
      e.password = 'Ingresá una contraseña.';
    } else if (fuerza.nivel === 'Débil') {
      e.password = 'La contraseña es muy débil. Usá 8 o más caracteres, mayúsculas, números y símbolos.';
    }

    if (confirmar !== password) {
      e.confirmar = 'Las contraseñas no coinciden.';
    }

    return e;
  };

  const manejarEnvio = async (ev) => {
    ev.preventDefault();

    const e = await validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    const nuevo = {
      nombre: nombre.trim(),
      correo: correo.trim().toLowerCase(),
      password: password,
      departamento: departamento.trim(),
      rol: 'residente',
      cuentaCreada: true, // sirve para marcar las reservas hechas con una cuenta nueva
    };
    await crearUsuario(nuevo);

    setExito(true);
    // Después de 2 segundos volvemos al login
    setTimeout(() => navigate('/'), 2000);
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-6">
          <div className="card shadow">
            <div className="card-body p-4">
              <h2 className="text-center mb-1">ResiVisita</h2>
              <p className="text-center text-muted mb-4">Registro de residente</p>

              {exito && (
                <div className="alert alert-success">
                  Cuenta creada con éxito. Te llevamos al inicio de sesión...
                </div>
              )}

              <form onSubmit={manejarEnvio} noValidate>
                <div className="mb-3">
                  <label className="form-label">Nombre y apellido</label>
                  <input
                    type="text"
                    className={'form-control' + (errores.nombre ? ' is-invalid' : '')}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.nombre}</div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Correo</label>
                  <input
                    type="email"
                    className={'form-control' + (errores.correo ? ' is-invalid' : '')}
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.correo}</div>
                </div>

                <div className="mb-3">
                  <label className="form-label">N.º de departamento</label>
                  <input
                    type="text"
                    className={'form-control' + (errores.departamento ? ' is-invalid' : '')}
                    value={departamento}
                    onChange={(e) => setDepartamento(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.departamento}</div>
                  <div className="form-text">Tiene que ser un departamento ya registrado por el administrador.</div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Contraseña</label>
                  <input
                    type="password"
                    className={'form-control' + (errores.password ? ' is-invalid' : '')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.password}</div>

                  {/* Barra de seguridad de la contraseña */}
                  {password !== '' && (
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
                    className={'form-control' + (errores.confirmar ? ' is-invalid' : '')}
                    value={confirmar}
                    onChange={(e) => setConfirmar(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.confirmar}</div>
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={exito}>
                  Crear cuenta
                </button>
              </form>

              <p className="text-center mt-3 mb-0">
                ¿Ya tenés cuenta? <Link to="/">Iniciá sesión</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Registro;
