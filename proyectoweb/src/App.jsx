import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import RutaProtegida from './components/RutaProtegida';
import Login from './pages/Login';
import Registro from './pages/Registro';
import RecuperarPassword from './pages/RecuperarPassword';
import Residentes from './pages/Residentes';
import Visitas from './pages/Visitas';
import AreasComunes from './pages/AreasComunes';
import Bitacora from './pages/Bitacora';
import Reportes from './pages/Reportes';

function Layout() {
  const { pathname } = useLocation();
  const rutasSinMenu = ['/', '/registro', '/recuperar'];
  const mostrarMenu = !rutasSinMenu.includes(pathname);

  return (
    <>
      {mostrarMenu && <Header />}
      <Routes>
        {/* Páginas públicas: no necesitan sesión */}
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<RecuperarPassword />} />

        {/* Páginas protegidas: roles dice quién puede entrar */}
        <Route
          path="/residentes"
          element={
            <RutaProtegida roles={['administrador', 'portero']}>
              <Residentes />
            </RutaProtegida>
          }
        />
        <Route
          path="/visitas"
          element={
            <RutaProtegida roles={['administrador', 'portero']}>
              <Visitas />
            </RutaProtegida>
          }
        />
        <Route
          path="/areas"
          element={
            <RutaProtegida roles={['administrador', 'portero', 'residente']}>
              <AreasComunes />
            </RutaProtegida>
          }
        />
        <Route
          path="/bitacora"
          element={
            <RutaProtegida roles={['administrador']}>
              <Bitacora />
            </RutaProtegida>
          }
        />
        <Route
          path="/reportes"
          element={
            <RutaProtegida roles={['administrador', 'portero']}>
              <Reportes />
            </RutaProtegida>
          }
        />
      </Routes>
      <Footer />
    </>
  );
}

// App: componente principal, envuelve todo con el sistema de rutas
function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
