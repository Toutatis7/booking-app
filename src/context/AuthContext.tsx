
/*
 * BOOKING SAAS - AUTH CONTEXT
 *
 * Gestiona globalmente la autenticación
 * y los datos del usuario conectado.
 */

import {
  useEffect,
  useState,
} from 'react'

import type { ReactNode } from 'react'

// Importamos el contexto y su tipo.
import { AuthContext } from './auth-context'
import type { AuthContextType } from './auth-context'



// Importamos los servicios de autenticación.
import {
  getCurrentUser,
  login as loginService,
  logout as logoutService,
} from '../services/auth.service'

// Importamos los tipos de datos.
import type {
  AuthUser,
  LoginCredentials,
} from '../services/auth.service'

// --------------------------------------------------
// PROVEEDOR DE AUTENTICACIÓN
// --------------------------------------------------

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {

  // Guarda los datos del usuario autenticado.
  const [user, setUser] = useState<AuthUser | null>(null)

  // Indica si estamos comprobando la sesión inicial.
  const [isLoading, setIsLoading] = useState(true)

  // Comprueba si ya existe una sesión al cargar la aplicación.
  useEffect(() => {
    async function checkSession() {
      try {
        const response = await getCurrentUser()

        // Si el backend reconoce la sesión, guardamos el usuario.
        setUser(response.user)
      } catch {
        // Si no hay sesión válida, dejamos el usuario vacío.
        setUser(null)
      } finally {
        // Terminamos la comprobación inicial.
        setIsLoading(false)
      }
    }

    checkSession()
  }, [])

  // ------------------------------------------------
  // FUNCIÓN LOGIN
  // ------------------------------------------------

  async function login(credentials: LoginCredentials): Promise<void> {

    // Enviamos las credenciales al backend.
    const response = await loginService(credentials)

    // Guardamos los datos del usuario recibido.
    setUser(response.user)
  }

  // ------------------------------------------------
  // FUNCIÓN LOGOUT
  // ------------------------------------------------

  async function logout(): Promise<void> {

    try {
      // Solicitamos al backend eliminar la cookie.
      await logoutService()
    } finally {
      // Limpiamos el usuario incluso si falla la petición.
      setUser(null)
    }
  }

  // ------------------------------------------------
  // VALORES DISPONIBLES EN TODA LA APLICACIÓN
  // ------------------------------------------------

  const value: AuthContextType = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}


