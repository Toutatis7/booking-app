
import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router'

// Layout principal de la aplicación.
import DashboardLayout from './components/layout/DashboardLayout'

// Proveedor global de autenticación.
import { AuthProvider } from './context/AuthContext'

// Componente que protege las rutas privadas.
import ProtectedRoute from './components/auth/ProtectedRoute'

// Página de inicio de sesión.
import Login from './pages/Login'

// Componente temporal para probar la conexión con Express.
import ApiConnectionTest from './components/ApiConnectionTest'

// Páginas de la aplicación.
import Dashboard from './pages/Dashboard'
import Calendario from './pages/Calendario'
import Reservas from './pages/Reservas'
import Clientes from './pages/Clientes'
import Servicios from './pages/Servicios'
import Configuracion from './pages/Configuracion'

function App() {
  return (
    // El proveedor permite acceder a la autenticación
    // desde cualquier componente de nuestra aplicación.
    <AuthProvider>

      <BrowserRouter>

        <Routes>

          {/* ----------------------------------------- */}
          {/* RUTA PÚBLICA                              */}
          {/* ----------------------------------------- */}

          {/* El usuario puede acceder sin autenticarse. */}
          <Route
            path="/login"
            element={<Login />}
          />

          {/* ----------------------------------------- */}
          {/* RUTAS PRIVADAS                            */}
          {/* ----------------------------------------- */}

          {/* Todas las rutas interiores requieren sesión. */}
          <Route element={<ProtectedRoute />}>

            {/* Layout común de las páginas privadas. */}
            <Route element={<DashboardLayout />}>

              {/* Página principal */}
              <Route path="/" element={<Dashboard />} />

              {/* Calendario */}
              <Route path="/calendario" element={<Calendario />} />

              {/* Gestión de reservas */}
              <Route path="/reservas" element={<Reservas />} />

              {/* Gestión de clientes */}
              <Route path="/clientes" element={<Clientes />} />

              {/* Gestión de servicios */}
              <Route path="/servicios" element={<Servicios />} />

              {/* Configuración */}
              <Route path="/configuracion" element={<Configuracion />} />

              {/* Prueba temporal de conexión con el backend */}
              <Route
                path="/conexion-backend"
                element={<ApiConnectionTest />}
              />

            </Route>

          </Route>

        </Routes>

      </BrowserRouter>

    </AuthProvider>
  )
}

export default App
