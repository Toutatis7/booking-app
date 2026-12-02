
/*
 * BOOKING SAAS - LOGIN
 *
 * Página de inicio de sesión.
 *
 * Permite al usuario introducir sus credenciales
 * y acceder a la aplicación.
 */

// Importamos los hooks y componentes necesarios.
import { useState, type SyntheticEvent } from 'react'

// Navigate permite redirigir al usuario.
// useAuth permite acceder a la autenticación global.
import { Navigate } from 'react-router'
import { useAuth } from '../context/useAuth'

function Login() {
  // Obtenemos las funciones y el estado de autenticación.
  const { login, isAuthenticated } = useAuth()

  // Estado para guardar el correo electrónico.
  const [email, setEmail] = useState('')

  // Estado para guardar la contraseña.
  const [password, setPassword] = useState('')

  // Indica si estamos enviando el formulario.
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Guarda los posibles mensajes de error.
  const [error, setError] = useState('')

  // Si el usuario ya está autenticado,
  // lo enviamos directamente al Dashboard.
  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  // Función que procesa el formulario.
  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    // Evitamos que el navegador recargue la página.
    event.preventDefault()

    // Limpiamos el error anterior.
    setError('')

    // Activamos el estado de envío.
    setIsSubmitting(true)

    try {
      // Llamamos al servicio de autenticación.
      await login({ email, password })

      // El AuthProvider actualizará el usuario.
      // ProtectedRoute permitirá entonces acceder al Dashboard.
    } catch (err) {
      // Mostramos el error recibido del backend.
      setError(
        err instanceof Error
          ? err.message
          : 'No se ha podido iniciar sesión.',
      )
    } finally {
      // Finalizamos el estado de envío.
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">

      <section className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

        {/* Título de la aplicación */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            Booking SaaS
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Accede a tu panel de gestión
          </p>
        </div>

        {/* Formulario de inicio de sesión */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Campo de correo electrónico */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Correo electrónico
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="usuario@empresa.com"
              autoComplete="username"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Campo de contraseña */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Contraseña
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Introduce tu contraseña"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Mensaje de error */}
          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Botón para iniciar sesión */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>

        </form>

      </section>

    </main>
  )
}

export default Login
