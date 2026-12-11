import { Navigate } from 'react-router-dom';

function RutaProtegida({ roles, children }) {

  const guardado = sessionStorage.getItem('usuario');
  const usuario = guardado ? JSON.parse(guardado) : null;

  if (!usuario) {
    return <Navigate to="/" />;
  }

  if (!roles.includes(usuario.rol)) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">No tenés permiso para ver esta página.</div>
      </div>
    );
  }

  return children;
}

export default RutaProtegida;
