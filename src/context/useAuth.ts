
/*
 * BOOKING SAAS - USE AUTH
 *
 * Hook personalizado para acceder al contexto
 * de autenticación desde cualquier componente.
 */

import { useContext } from 'react'

// Importamos el contexto global.
import { AuthContext } from './auth-context'

// --------------------------------------------------
// HOOK PERSONALIZADO
// --------------------------------------------------

export function useAuth() {

  // Recuperamos los datos del contexto.
  const context = useContext(AuthContext)

  // Comprobamos que el hook se utiliza dentro del proveedor.
  if (context === undefined) {
    throw new Error(
      'useAuth debe utilizarse dentro de AuthProvider',
    )
  }

  // Devolvemos los datos y funciones de autenticación.
  return context
}
