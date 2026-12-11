import { useState, useEffect } from 'react';
import { obtenerResidentes, crearResidente, actualizarResidente } from '../data/residentes';

function Residentes() {
  const guardado = sessionStorage.getItem('usuario');
  const usuario = guardado ? JSON.parse(guardado) : null;
  const esAdmin = usuario !== null && usuario.rol === 'administrador';

  const [residentes, setResidentes] = useState([]); 
  const [busqueda, setBusqueda] = useState('');             
  const [incluirBajas, setIncluirBajas] = useState(false);

  const [mostrarForm, setMostrarForm] = useState(false); 
  const [editandoId, setEditandoId] = useState(null);    
  const [departamento, setDepartamento] = useState('');  
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [errores, setErrores] = useState({});            


  const cargar = async () => {
    const datos = await obtenerResidentes();
    setResidentes(datos);
  };

  // Al abrir la pantalla se cargan los residentes una sola vez
  useEffect(() => {
    cargar();
  }, []);

  // Abre el formulario vacío para crear un residente nuevo
  const abrirNuevo = () => {
    setEditandoId(null);
    setDepartamento('');
    setNombre('');
    setTelefono('');
    setErrores({});
    setMostrarForm(true);
  };

  // Abre el formulario con los datos de un residente para editarlo
  const abrirEditar = (r) => {
    setEditandoId(r.id);
    setDepartamento(r.departamento);
    setNombre(r.nombre);
    setTelefono(r.telefono);
    setErrores({});
    setMostrarForm(true);
  };

  // Cierra el formulario sin guardar
  const cancelar = () => {
    setMostrarForm(false);
    setEditandoId(null);
    setErrores({});
  };

  const validar = () => {
    const e = {};
    const depto = departamento.trim();

    if (depto === '') {
      e.departamento = 'Ingresá el número de departamento.';
    } else if (residentes.some((r) => r.activo && r.departamento === depto && r.id !== editandoId)) {
      e.departamento = 'Ese departamento ya tiene un titular activo.';
    }

    if (nombre.trim().length < 3) {
      e.nombre = 'Ingresá el nombre completo (mínimo 3 letras).';
    }

    // Celular boliviano: 8 dígitos que empiezan con 6 o 7
    if (!/^[67]\d{7}$/.test(telefono.trim())) {
      e.telefono = 'Ingresá un celular de 8 dígitos que empiece con 6 o 7.';
    }

    return e;
  };

  const guardar = async (ev) => {
    ev.preventDefault();

    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    const datos = {
      departamento: departamento.trim(),
      nombre: nombre.trim(),
      telefono: telefono.trim(),
    };

    if (editandoId === null) {
      const nuevo = {
        departamento: datos.departamento,
        nombre: datos.nombre,
        telefono: datos.telefono,
        activo: true,
      };
      await crearResidente(nuevo);
    } else {
      const actual = residentes.find((r) => r.id === editandoId);
      await actualizarResidente(editandoId, {
        departamento: datos.departamento,
        nombre: datos.nombre,
        telefono: datos.telefono,
        activo: actual.activo, 
      });
    }
    await cargar();
    cancelar();
  };

  const darDeBaja = async (r) => {
    if (window.confirm('¿Dar de baja a ' + r.nombre + '? Podrás reactivarlo después.')) {
      await actualizarResidente(r.id, Object.assign({}, r, { activo: false }));
      await cargar();
    }
  };

  const reactivar = async (r) => {
    if (residentes.some((x) => x.activo && x.departamento === r.departamento)) {
      window.alert('Ese departamento ya tiene un titular activo.');
      return;
    }
    await actualizarResidente(r.id, Object.assign({}, r, { activo: true }));
    await cargar();
  };

  const visibles = residentes
    .filter((r) => incluirBajas || r.activo)
    .filter((r) => (r.nombre + ' ' + r.departamento).toLowerCase().includes(busqueda.toLowerCase()));

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h2 mb-0">Residentes y departamentos</h1>
        {/* El botón de nuevo residente solo lo ve el administrador */}
        {esAdmin && (
          <button className="btn btn-primary" onClick={abrirNuevo}>
            + Nuevo residente
          </button>
        )}
      </div>

      {/* Formulario de crear/editar (solo se ve cuando mostrarForm es true) */}
      {mostrarForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h2 className="h5">{editandoId === null ? 'Nuevo residente' : 'Editar residente'}</h2>
            <form onSubmit={guardar} noValidate>
              <div className="row g-3">
                <div className="col-12 col-md-3">
                  <label className="form-label">N.º de departamento</label>
                  <input
                    type="text"
                    className={'form-control' + (errores.departamento ? ' is-invalid' : '')}
                    value={departamento}
                    onChange={(e) => setDepartamento(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.departamento}</div>
                </div>
                <div className="col-12 col-md-5">
                  <label className="form-label">Nombre completo</label>
                  <input
                    type="text"
                    className={'form-control' + (errores.nombre ? ' is-invalid' : '')}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.nombre}</div>
                </div>
                <div className="col-12 col-md-4">
                  <label className="form-label">Celular</label>
                  <input
                    type="text"
                    className={'form-control' + (errores.telefono ? ' is-invalid' : '')}
                    maxLength={8}
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.telefono}</div>
                </div>
              </div>
              <div className="mt-3 d-flex gap-2">
                <button type="submit" className="btn btn-success">Guardar</button>
                <button type="button" className="btn btn-outline-secondary" onClick={cancelar}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Buscador y filtro de bajas */}
      <div className="row g-2 mb-3 align-items-center">
        <div className="col-12 col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por nombre o departamento..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-6">
          <div className="form-check">
            <input
              type="checkbox"
              className="form-check-input"
              id="incluirBajas"
              checked={incluirBajas}
              onChange={(e) => setIncluirBajas(e.target.checked)}
            />
            <label className="form-check-label" htmlFor="incluirBajas">
              Incluir residentes dados de baja
            </label>
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle bg-white">
          <thead className="table-dark">
            <tr>
              <th>Depto.</th>
              <th>Nombre</th>
              <th>Celular</th>
              <th>Estado</th>
              {esAdmin && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && (
              <tr>
                <td colSpan={esAdmin ? 5 : 4} className="text-center text-muted">
                  No hay residentes para mostrar.
                </td>
              </tr>
            )}
            {visibles.map((r) => (
              <tr key={r.id} className={r.activo ? '' : 'table-secondary'}>
                <td>{r.departamento}</td>
                <td>{r.nombre}</td>
                <td>{r.telefono}</td>
                <td>
                  {r.activo ? (
                    <span className="badge bg-success">Activo</span>
                  ) : (
                    <span className="badge bg-secondary">De baja</span>
                  )}
                </td>
                {/* Botones de acción: solo el administrador */}
                {esAdmin && (
                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(r)}>
                        Editar
                      </button>
                      {r.activo ? (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => darDeBaja(r)}>
                          Dar de baja
                        </button>
                      ) : (
                        <button className="btn btn-sm btn-outline-success" onClick={() => reactivar(r)}>
                          Reactivar
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!esAdmin && (
        <p className="text-muted">Tu rol solo permite consultar esta lista.</p>
      )}
    </div>
  );
}

export default Residentes;
