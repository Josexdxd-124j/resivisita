import { useState, useEffect } from 'react';
import { areas, hoy, estadoReserva, obtenerReservas, crearReserva, actualizarReserva } from '../data/reservas';
import { obtenerResidentes } from '../data/residentes';
import { obtenerUsuarios } from '../data/usuarios';

function formatearFecha(f) {
  const [anio, mes, dia] = f.split('-');
  return dia + '/' + mes + '/' + anio;
}

function EtiquetaOrigen({ origen }) {
  if (origen === 'cuenta-creada') return <span className="badge bg-info text-dark ms-2">Cuenta creada</span>;
  if (origen === 'cuenta-ejemplo') return <span className="badge bg-light text-dark border ms-2">Cuenta de residente</span>;
  if (origen === 'personal') return <span className="badge bg-secondary ms-2">Reservó el personal</span>;
  return null;
}

function EtiquetaEstado({ reserva }) {
  const estado = estadoReserva(reserva);
  if (estado === 'activa') return <span className="badge bg-success">Activa</span>;
  if (estado === 'realizada') return <span className="badge bg-primary">Realizada</span>;
  return <span className="badge bg-secondary">Cancelada</span>;
}

function AreasComunes() {
  const guardado = sessionStorage.getItem('usuario');
  const usuario = guardado ? JSON.parse(guardado) : null;
  const esResidente = usuario !== null && usuario.rol === 'residente';

  const [usuariosBD, setUsuariosBD] = useState([]);
  const [residentes, setResidentes] = useState([]);

  const cuenta = usuario
    ? usuariosBD.find((u) => u.correo === usuario.correo)
    : null;
  const miDepartamento = cuenta && cuenta.departamento ? cuenta.departamento : '';
  const cuentaCreada = cuenta !== null && cuenta !== undefined && cuenta.cuentaCreada === true;

  const [reservas, setReservas] = useState([]);
  const [area, setArea] = useState('');       
  const [fecha, setFecha] = useState('');
  const [aNombreDe, setANombreDe] = useState(''); 
  const [errores, setErrores] = useState({}); 
  const [mensaje, setMensaje] = useState(''); 
  const [incluirCanceladas, setIncluirCanceladas] = useState(false); 

  const residentesActivos = residentes.filter((r) => r.activo);
  const cargar = async () => {
    const datos = await obtenerReservas();
    setReservas(datos);
  };

  useEffect(() => {
    cargar();
    obtenerResidentes().then((datos) => setResidentes(datos));
    obtenerUsuarios().then((datos) => setUsuariosBD(datos));
  }, []);

  const validar = () => {
    const e = {};
    if (area === '') e.area = 'Elegí un área común.';

    if (fecha === '') {
      e.fecha = 'Elegí una fecha.';
    } else if (fecha < hoy()) {
      e.fecha = 'No se puede reservar en una fecha pasada.';
    } else if (area !== '' && reservas.some((r) => r.estado === 'activa' && r.area === area && r.fecha === fecha)) {
      // Ya hay una reserva activa de esa área en esa fecha
      e.fecha = 'Esa fecha ya está ocupada para ' + area + '. Elegí otra.';
    }

    if (!esResidente && aNombreDe === '') e.aNombreDe = 'Elegí a nombre de quién es la reserva.';
    return e;
  };

  // Se ejecuta al presionar "Reservar"
  const reservar = async (ev) => {
    ev.preventDefault();
    setMensaje('');

    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    let nueva;
    if (esResidente) {
      
      nueva = {
        area,
        fecha,
        residente: usuario.nombre,
        correo: usuario.correo,
        departamento: miDepartamento,
        origen: cuentaCreada ? 'cuenta-creada' : 'cuenta-ejemplo',
        estado: 'activa',
      };
    } else {

      const elegido = residentesActivos.find((r) => String(r.id) === aNombreDe);
      nueva = {
        area,
        fecha,
        residente: elegido.nombre,
        departamento: elegido.departamento,
        origen: 'personal',
        estado: 'activa',
      };
    }

    await crearReserva(nueva);
    await cargar();
    setMensaje('Reserva confirmada: ' + area + ', ' + formatearFecha(fecha));
    setArea('');
    setFecha('');
    setANombreDe('');
  };

  const cancelar = async (r) => {
    if (window.confirm('¿Cancelar la reserva de ' + r.area + ' del ' + formatearFecha(r.fecha) + '?')) {
      
      await actualizarReserva(r.id, Object.assign({}, r, { estado: 'cancelada' }));
      await cargar();
    }
  };

  const esMia = (r) => (r.correo ? r.correo === usuario.correo : r.residente === usuario.nombre);

  const puedeCancelar = (r) =>
    estadoReserva(r) === 'activa' && (!esResidente || esMia(r));

  const ocupadas = reservas
    .filter((r) => r.estado === 'activa' && r.fecha >= hoy())
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const lista = reservas
    .filter((r) => incluirCanceladas || r.estado === 'activa')
    .filter((r) => !esResidente || esMia(r))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  return (
    <div className="container mt-4">
      <h1 className="h2 mb-3">Áreas comunes</h1>

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h5">Reservar un área</h2>
              {esResidente && miDepartamento !== '' && (
                <p className="text-muted small">Tu reserva quedará a nombre del departamento {miDepartamento}.</p>
              )}
              {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}
              <form onSubmit={reservar} noValidate>
                <div className="mb-3">
                  <label className="form-label">Área común</label>
                  <select
                    className={'form-select' + (errores.area ? ' is-invalid' : '')}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  >
                    <option value="">-- Elegí un área --</option>
                    {areas.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                  <div className="invalid-feedback">{errores.area}</div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Fecha</label>
                  {/* min={hoy()} no deja elegir días pasados */}
                  <input
                    type="date"
                    className={'form-control' + (errores.fecha ? ' is-invalid' : '')}
                    min={hoy()}
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.fecha}</div>
                </div>

                {/* Este campo solo lo ve el personal (administrador y portero) */}
                {!esResidente && (
                  <div className="mb-3">
                    <label className="form-label">A nombre de</label>
                    <select
                      className={'form-select' + (errores.aNombreDe ? ' is-invalid' : '')}
                      value={aNombreDe}
                      onChange={(e) => setANombreDe(e.target.value)}
                    >
                      <option value="">-- Elegí un residente --</option>
                      {residentesActivos.map((r) => (
                        <option key={r.id} value={r.id}>{r.departamento} — {r.nombre}</option>
                      ))}
                    </select>
                    <div className="invalid-feedback">{errores.aNombreDe}</div>
                  </div>
                )}

                <button type="submit" className="btn btn-primary">Reservar</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h5">Fechas ocupadas</h2>
              <div className="table-responsive">
                <table className="table table-sm table-bordered align-middle mb-0">
                  <thead className="table-light">
                    <tr><th>Área</th><th>Fecha</th></tr>
                  </thead>
                  <tbody>
                    {ocupadas.length === 0 && (
                      <tr><td colSpan={2} className="text-center text-muted">No hay fechas ocupadas.</td></tr>
                    )}
                    {ocupadas.map((r) => (
                      <tr key={r.id}>
                        <td>{r.area}</td>
                        <td><span className="badge bg-danger">{formatearFecha(r.fecha)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4 mb-2">
        <h2 className="h5 mb-0">{esResidente ? 'Mis reservas' : 'Todas las reservas'}</h2>
        <div className="form-check">
          <input
            type="checkbox"
            className="form-check-input"
            id="incluirCanceladas"
            checked={incluirCanceladas}
            onChange={(e) => setIncluirCanceladas(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="incluirCanceladas">Incluir canceladas</label>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle bg-white">
          <thead className="table-dark">
            <tr>
              <th>Área</th>
              <th>Fecha</th>
              {!esResidente && <th>Residente</th>}
              {!esResidente && <th>Depto.</th>}
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && (
              <tr>
                <td colSpan={esResidente ? 4 : 6} className="text-center text-muted">No hay reservas para mostrar.</td>
              </tr>
            )}
            {lista.map((r) => (
              <tr key={r.id} className={r.estado === 'activa' ? '' : 'table-secondary'}>
                <td>{r.area}</td>
                <td>{formatearFecha(r.fecha)}</td>
                {!esResidente && (
                  <td>
                    {r.residente}
                    <EtiquetaOrigen origen={r.origen} />
                  </td>
                )}
                {!esResidente && <td>{r.departamento ? r.departamento : '—'}</td>}
                <td><EtiquetaEstado reserva={r} /></td>
                <td>
                  {/* El botón Cancelar solo aparece si la persona puede cancelar esa reserva */}
                  {puedeCancelar(r) && (
                    <button className="btn btn-sm btn-outline-danger" onClick={() => cancelar(r)}>
                      Cancelar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AreasComunes;
