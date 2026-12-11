import { useState, useEffect } from 'react';
import { obtenerVisitas, crearVisita, actualizarVisita } from '../data/visitas';
import { obtenerResidentes } from '../data/residentes';

function formatearFecha(iso) {
  const d = new Date(iso);
  const dos = (n) => String(n).padStart(2, '0');
  return dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + dos(d.getHours()) + ':' + dos(d.getMinutes());
}

function Visitas() {
  const [visitas, setVisitas] = useState([]);          
  const [residentes, setResidentes] = useState([]);    
  const [visitante, setVisitante] = useState('');      
  const [documento, setDocumento] = useState('');
  const [departamento, setDepartamento] = useState('');
  const [errores, setErrores] = useState({});          
  const [busqueda, setBusqueda] = useState('');        
  const [soloDentro, setSoloDentro] = useState(false); 
  const [mensaje, setMensaje] = useState('');          

  const deptos = residentes.filter((r) => r.activo);

  const cargar = async () => {
    const datos = await obtenerVisitas();
    setVisitas(datos);
  };

  useEffect(() => {
    cargar();
    obtenerResidentes().then((datos) => setResidentes(datos));
  }, []);

  const validar = () => {
    const e = {};
    if (visitante.trim().length < 3) {
      e.visitante = 'Ingresá el nombre del visitante (mínimo 3 letras).';
    }
    // El carnet debe tener solo números, de 5 a 10 dígitos
    if (!/^\d{5,10}$/.test(documento.trim())) {
      e.documento = 'Ingresá el carnet con solo números (5 a 10 dígitos).';
    }
    if (departamento === '') {
      e.departamento = 'Elegí a qué departamento va.';
    }
    return e;
  };

  const registrarEntrada = async (ev) => {
    ev.preventDefault();
    setMensaje('');

    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    const nueva = {
      visitante: visitante.trim(),
      documento: documento.trim(),
      departamento,
      entrada: new Date().toISOString(),
      salida: null,
    };
    await crearVisita(nueva);
    await cargar();
    setVisitante('');
    setDocumento('');
    setDepartamento('');
    setMensaje('Entrada registrada: ' + nueva.visitante);
  };

  const registrarSalida = async (v) => {
    await actualizarVisita(v.id, Object.assign({}, v, { salida: new Date().toISOString() }));
    await cargar();
  };

  const dentro = visitas.filter((v) => v.salida === null).length;

  const visibles = visitas
    .filter((v) => !soloDentro || v.salida === null)
    .filter((v) =>
      (v.visitante + ' ' + v.documento + ' ' + v.departamento).toLowerCase().includes(busqueda.toLowerCase())
    );

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h2 mb-0">Control de visitas</h1>
        <span className="badge bg-primary fs-6">Dentro del edificio: {dentro}</span>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <h2 className="h5">Registrar entrada</h2>
          {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}
          <form onSubmit={registrarEntrada} noValidate>
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <label className="form-label">Nombre del visitante</label>
                <input
                  type="text"
                  className={'form-control' + (errores.visitante ? ' is-invalid' : '')}
                  value={visitante}
                  onChange={(e) => setVisitante(e.target.value)}
                />
                <div className="invalid-feedback">{errores.visitante}</div>
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label">Carnet de identidad</label>
                <input
                  type="text"
                  className={'form-control' + (errores.documento ? ' is-invalid' : '')}
                  maxLength={10}
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                />
                <div className="invalid-feedback">{errores.documento}</div>
              </div>
              <div className="col-12 col-md-5">
                <label className="form-label">Visita a</label>
                <select
                  className={'form-select' + (errores.departamento ? ' is-invalid' : '')}
                  value={departamento}
                  onChange={(e) => setDepartamento(e.target.value)}
                >
                  <option value="">-- Elegí un departamento --</option>
                  {deptos.map((r) => (
                    <option key={r.id} value={r.departamento}>
                      {r.departamento} — {r.nombre}
                    </option>
                  ))}
                </select>
                <div className="invalid-feedback">{errores.departamento}</div>
              </div>
            </div>
            <button type="submit" className="btn btn-success mt-3">Registrar entrada</button>
          </form>
        </div>
      </div>

      {/* Buscador y filtro */}
      <div className="row g-2 mb-3 align-items-center">
        <div className="col-12 col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por visitante, carnet o departamento..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-6">
          <div className="form-check">
            <input
              type="checkbox"
              className="form-check-input"
              id="soloDentro"
              checked={soloDentro}
              onChange={(e) => setSoloDentro(e.target.checked)}
            />
            <label className="form-check-label" htmlFor="soloDentro">
              Mostrar solo quienes siguen dentro
            </label>
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle bg-white">
          <thead className="table-dark">
            <tr>
              <th>Visitante</th>
              <th>Carnet</th>
              <th>Depto.</th>
              <th>Entrada</th>
              <th>Salida</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-muted">No hay visitas para mostrar.</td>
              </tr>
            )}
            {visibles.map((v) => (
              <tr key={v.id}>
                <td>{v.visitante}</td>
                <td>{v.documento}</td>
                <td>{v.departamento}</td>
                <td>{formatearFecha(v.entrada)}</td>
                <td>{v.salida ? formatearFecha(v.salida) : '—'}</td>
                <td>
                  {/* Si ya salió muestra "Salió"; si no, el botón para registrar la salida */}
                  {v.salida ? (
                    <span className="badge bg-secondary">Salió</span>
                  ) : (
                    <button className="btn btn-sm btn-warning" onClick={() => registrarSalida(v)}>
                      Registrar salida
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

export default Visitas;
