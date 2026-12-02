/*
 * BOOKING SAAS - AUTH CONTEXT DEFINITION
 *
 * Define el contexto compartido de autenticación.
 */

import { createContext } from 'react'

import type { AuthUser, LoginCredentials } from '../services/auth.service'

// Definimos los datos y funciones disponibles en el contexto.
export interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
}

// Creamos el contexto global.
export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
)