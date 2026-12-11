import { NavLink, useNavigate } from 'react-router-dom';
import { registrarEvento } from '../utils/bitacora';

function Header() {
  const navigate = useNavigate();

  // Leemos el usuario 
  const guardado = sessionStorage.getItem('usuario');
  const usuario = guardado ? JSON.parse(guardado) : null;
  const rol = usuario ? usuario.rol : '';

  const esPersonal = rol === 'administrador' || rol === 'portero';

  const cerrarSesion = async () => {
    if (usuario) await registrarEvento(usuario.correo, 'Cierre de sesión');
    sessionStorage.removeItem('usuario');
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <span className="navbar-brand">ResiVisita</span>

        {/* Botón de las 3 rayitas que aparece en pantallas pequeñas */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menuPrincipal"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="menuPrincipal">
          <div className="navbar-nav me-auto">
            {/* Residentes y Visitas: solo para administrador y portero */}
            {esPersonal && (
              <>
                <NavLink className="nav-link" to="/residentes">Residentes</NavLink>
                <NavLink className="nav-link" to="/visitas">Visitas</NavLink>
              </>
            )}
            {/* Áreas comunes: la ven todos los roles */}
            <NavLink className="nav-link" to="/areas">Áreas comunes</NavLink>
            {/* Bitácora: solo el administrador */}
            {rol === 'administrador' && (
              <NavLink className="nav-link" to="/bitacora">Bitácora</NavLink>
            )}
            {/* Reportes: administrador y portero */}
            {esPersonal && (
              <NavLink className="nav-link" to="/reportes">Reportes</NavLink>
            )}
          </div>

          {/* Muestra el nombre y rol de quien inició sesión */}
          {usuario && (
            <span className="navbar-text me-3">
              {usuario.nombre} ({usuario.rol})
            </span>
          )}
          <button className="btn btn-outline-light btn-sm" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Header;
