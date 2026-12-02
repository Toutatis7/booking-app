
/*
 * BOOKING SAAS - AUTH SERVICE
 *
 * Centraliza las peticiones HTTP relacionadas
 * con el inicio y cierre de sesión.
 */

// Importamos la función que gestiona las peticiones al backend.
import { apiRequest } from './api'

// --------------------------------------------------
// TIPOS DE DATOS
// --------------------------------------------------

// Representa los datos de un usuario autenticado.
export interface AuthUser {
  id: string
  name: string
  email: string
  role: string
  companyId: string | null
}

// Representa los datos que enviamos al iniciar sesión.
export interface LoginCredentials {
  email: string
  password: string
}

// Representa la respuesta del backend al iniciar sesión.
interface LoginResponse {
  status: string
  message: string
  user: AuthUser
}

// Representa la información de la empresa asociada.
interface AuthCompany {
  id: string
  name: string
  slug: string
}

// Representa la respuesta al consultar la sesión actual.
interface CurrentUserResponse {
  status: string
  user: AuthUser & {
    company: AuthCompany | null
  }
}

// --------------------------------------------------
// INICIAR SESIÓN
// --------------------------------------------------

export function login(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',

    // Convertimos las credenciales a JSON.
    body: JSON.stringify(credentials),
  })
}

// --------------------------------------------------
// CONSULTAR SESIÓN ACTUAL
// --------------------------------------------------

export function getCurrentUser(): Promise<CurrentUserResponse> {
  return apiRequest<CurrentUserResponse>('/auth/me', {
    method: 'GET',
  })
}

// --------------------------------------------------
// CERRAR SESIÓN
// --------------------------------------------------

export function logout(): Promise<{ status: string; message: string }> {
  return apiRequest('/auth/logout', {
    method: 'POST',
  })
}
