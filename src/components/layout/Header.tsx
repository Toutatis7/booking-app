
import { useState } from 'react'

// Iconos de Lucide.
import { Search, Bell, LogOut } from 'lucide-react'

// Accedemos al contexto global de autenticación.
import { useAuth } from '../../context/useAuth'

// Propiedades que recibe el componente.
type HeaderProps = {
  title: string
}

function Header({ title }: HeaderProps) {

  // Obtenemos el usuario y la función de cierre de sesión.
  const { user, logout } = useAuth()

  // Controlamos el estado del botón de cierre de sesión.
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Procesamos el cierre de sesión.
  async function handleLogout() {

    // Evitamos enviar varias peticiones simultáneas.
    setIsLoggingOut(true)

    try {

      // Llamamos al servicio de autenticación.
      // El backend eliminará la cookie de sesión.
      await logout()

    } catch (error) {

      // Mostramos cualquier error en la consola.
      console.error('Error al cerrar sesión:', error)

    } finally {

      // Finalizamos el estado de carga.
      setIsLoggingOut(false)

    }
  }

  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 md:px-8">

      {/* Título de la página */}
      <div className="min-w-0 pl-12 md:pl-0">

        <h2 className="truncate text-lg font-bold text-slate-800 md:text-xl">
          {title}
        </h2>

        <p className="hidden text-sm text-slate-500 sm:block">
          Gestiona tus reservas y citas
        </p>

      </div>

      {/* Acciones del encabezado */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">

        {/* Buscador */}
        <div className="hidden items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 lg:flex">

          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Buscar..."
            aria-label="Buscar"
            className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />

        </div>

        {/* Notificaciones */}
        <button
          type="button"
          className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100"
          aria-label="Notificaciones"
        >

          <Bell size={21} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />

        </button>

        {/* Información del usuario autenticado */}
        <div className="flex items-center gap-2 rounded-lg p-2">

          {/* Inicial del nombre del usuario */}
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">

            {user?.name?.charAt(0).toUpperCase() ?? 'U'}

          </div>

          {/* Nombre del usuario */}
          <span className="hidden text-sm font-medium text-slate-700 sm:block">

            {user?.name ?? 'Usuario'}

          </span>

        </div>

        {/* Botón para cerrar sesión */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          className="flex items-center gap-2 rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >

          <LogOut size={20} />

          <span className="hidden text-sm font-medium md:block">

            {isLoggingOut ? 'Saliendo...' : 'Salir'}

          </span>

        </button>

      </div>

    </header>
  )
}

export default Header
