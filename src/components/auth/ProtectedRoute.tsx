
/*
 * BOOKING SAAS - PROTECTED ROUTE
 *
 * Protege las páginas que requieren
 * un usuario autenticado.
 */

import { Navigate, Outlet } from 'react-router'

// Importamos nuestro hook de autenticación.
import { useAuth } from '../../context/useAuth'

export default function ProtectedRoute() {

  // Recuperamos el estado de autenticación.
  const { isAuthenticated, isLoading } = useAuth()

  // Mientras comprobamos la sesión no mostramos las páginas.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">
          Comprobando sesión...
        </p>
      </div>
    )
  }

  // Si no existe una sesión, redirigimos al login.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Si existe sesión, permitimos mostrar las rutas hijas.
  return <Outlet />
}
