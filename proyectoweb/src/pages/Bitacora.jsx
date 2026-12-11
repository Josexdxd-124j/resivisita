import { useState, useEffect } from 'react';
import { leerBitacora } from '../utils/bitacora';

function formatearFechaHora(iso) {
  const d = new Date(iso);
  const dos = (n) => String(n).padStart(2, '0');
  return (
    dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' +
    dos(d.getHours()) + ':' + dos(d.getMinutes()) + ':' + dos(d.getSeconds())
  );
}

function colorEvento(evento) {
  if (evento === 'Inicio de sesión') return 'bg-success';
  if (evento === 'Cierre de sesión') return 'bg-secondary';
  if (evento.startsWith('Cuenta bloqueada')) return 'bg-danger';
  return 'bg-warning text-dark'; // intentos fallidos
}

function Bitacora() {
  const [registros, setRegistros] = useState([]);
  const [tipo, setTipo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    leerBitacora().then((datos) => setRegistros(datos));
  }, []);

  const visibles = registros
    .filter((r) => {
      if (tipo === 'ingresos') return r.evento === 'Inicio de sesión' || r.evento === 'Cierre de sesión';
      if (tipo === 'alertas') return r.evento !== 'Inicio de sesión' && r.evento !== 'Cierre de sesión';
      return true;
    })
    .filter((r) => r.usuario.toLowerCase().includes(busqueda.toLowerCase()));

  return (
    <div className="container mt-4">
      <h1 className="h2 mb-1">Bitácora de seguridad</h1>
      <p className="text-muted">Registro de inicios y cierres de sesión. Es solo de lectura: no se puede editar ni borrar.</p>

      <div className="row g-2 mb-3">
        <div className="col-12 col-md-6">
          {/* Buscador por usuario */}
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por usuario..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-6">
          {/* Filtro por tipo de evento */}
          <select className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="todos">Todos los eventos</option>
            <option value="ingresos">Solo inicios y cierres de sesión</option>
            <option value="alertas">Solo alertas (intentos fallidos y bloqueos)</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle bg-white">
          <thead className="table-dark">
            <tr>
              <th>Usuario</th>
              <th>IP</th>
              <th>Evento</th>
              <th>Navegador</th>
              <th>Fecha y hora</th>
            </tr>
          </thead>
          <tbody>
            {/* Mensaje cuando no hay registros */}
            {visibles.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted">No hay registros para mostrar.</td>
              </tr>
            )}
            {/* Una fila por cada registro */}
            {visibles.map((r) => (
              <tr key={r.id}>
                <td>{r.usuario}</td>
                <td>{r.ip}</td>
                <td><span className={'badge ' + colorEvento(r.evento)}>{r.evento}</span></td>
                <td>{r.navegador}</td>
                <td>{formatearFechaHora(r.fecha)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Bitacora;
