
import { lazy, Suspense } from 'react'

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
const Login = lazy(() => import('./pages/Login'))

// Componente temporal para probar la conexión con Express.
const ApiConnectionTest = lazy(
  () => import('./components/ApiConnectionTest')
)

// Páginas de la aplicación.
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Calendario = lazy(() => import('./pages/Calendario'))
const Reservas = lazy(() => import('./pages/Reservas'))
const Clientes = lazy(() => import('./pages/Clientes'))
const Servicios = lazy(() => import('./pages/Servicios'))
const Configuracion = lazy(() => import('./pages/Configuracion'))

function App() {
  return (
    // El proveedor permite acceder a la autenticación
    // desde cualquier componente de nuestra aplicación.
    <AuthProvider>

      <BrowserRouter>

        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="text-sm text-slate-500">
                Cargando aplicación...
              </p>
            </div>
          }
        >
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
        </Suspense>
      </BrowserRouter>

    </AuthProvider>
  )
}

export default App
