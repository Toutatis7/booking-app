
/*
 * BOOKING SAAS - API SERVICE
 *
 * Este archivo centraliza la comunicación entre React
 * y nuestro backend desarrollado con Express.
 */

// Dirección base de nuestra API.
// Vite redirigirá las peticiones /api hacia Express.
const API_BASE_URL = '/api'

// --------------------------------------------------
// TIPOS DE DATOS
// --------------------------------------------------

// Estructura de la respuesta del endpoint de salud.
export interface ApiHealth {
  status: string
  message: string
}

// Estructura de la respuesta de comprobación de PostgreSQL.
export interface ApiDatabaseHealth {
  status: string
  database: string
  message: string
}

// Estructura de posibles errores enviados por el backend.
interface ApiErrorResponse {
  message?: string
  detail?: string
}

// --------------------------------------------------
// FUNCIÓN GENERAL PARA LAS PETICIONES HTTP
// --------------------------------------------------

/**
 * Realiza una petición HTTP al backend.
 *
 * T representa el tipo de dato que esperamos recibir.
 * Por ejemplo: ApiHealth, Client, Booking, etc.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {

  // Preparamos las cabeceras HTTP.
  const headers = new Headers(options.headers)

  // Indicamos que esperamos recibir una respuesta JSON.
  headers.set('Accept', 'application/json')

  // Si enviamos información, indicamos que es JSON.
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  // Realizamos la petición al backend.
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include', // Incluimos cookies para autenticación.
    // Enviamos las cabeceras HTTP preparadas anteriormente.
    headers,
  })

  // Comprobamos si el servidor ha respondido con un error.
  if (!response.ok) {

    // Mensaje de error predeterminado.
    let errorMessage = `Error HTTP ${response.status}`

    // Intentamos recuperar el mensaje enviado por Express.
    try {
      const errorData =
        await response.json() as ApiErrorResponse

      errorMessage =
        errorData.message ??
        errorData.detail ??
        errorMessage

    } catch {
      // Si la respuesta no contiene JSON,
      // conservamos el mensaje de error predeterminado.
    }

    // Lanzamos el error para que lo gestione quien
    // haya llamado a esta función.
    throw new Error(errorMessage)
  }

  // Una respuesta HTTP 204 no contiene información.
  if (response.status === 204) {
    return undefined as T
  }

  // Convertimos la respuesta JSON al tipo esperado.
  return await response.json() as T
}

// --------------------------------------------------
// COMPROBACIÓN DE LA API
// --------------------------------------------------

/**
 * Consulta el endpoint de salud de nuestro backend.
 */
export function getApiHealth(): Promise<ApiHealth> {
  return apiRequest<ApiHealth>('/health')
}
// --------------------------------------------------
// COMPROBACIÓN DE POSTGRESQL
// --------------------------------------------------

/**
 * Consulta el endpoint que comprueba la conexión
 * entre Express y PostgreSQL.
 */
export function getApiDatabaseHealth(): Promise<ApiDatabaseHealth> {
  return apiRequest<ApiDatabaseHealth>('/health/database')
}
