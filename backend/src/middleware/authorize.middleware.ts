
/*
 * BOOKING SAAS - AUTHORIZE MIDDLEWARE
 *
 * Comprueba si el usuario autenticado
 * tiene permiso para acceder a una ruta.
 */

// Importamos los tipos de Express.
import type { Request, Response, NextFunction } from 'express'

// Importamos el tipo de datos de autenticación.
import type { AuthPayload } from './auth.middleware.js'

// --------------------------------------------------
// ROLES DE USUARIO
// --------------------------------------------------

// Estos roles deben coincidir con los definidos
// en el enum UserRole de nuestro schema.prisma.
export type UserRole =
  | 'OWNER'
  | 'ADMIN'
  | 'STAFF'
  | 'SUPER_ADMIN'

// --------------------------------------------------
// MIDDLEWARE DE AUTORIZACIÓN
// --------------------------------------------------

/*
 * Recibe los roles que pueden acceder a una ruta.
 *
 * Ejemplo:
 * authorizeRoles('OWNER', 'ADMIN')
 *
 * Solamente permitirá continuar a usuarios
 * que tengan alguno de esos dos roles.
 */
export function authorizeRoles(...allowedRoles: UserRole[]) {

  // Devolvemos el middleware que ejecutará Express.
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ): void => {

    // Recuperamos los datos del usuario autenticado.
    const auth = res.locals.auth as AuthPayload | undefined

    // Si no hay datos de autenticación,
    // rechazamos la petición.
    if (!auth) {
      res.status(401).json({
        status: 'error',
        message: 'Debes iniciar sesión para acceder',
      })
      return
    }

    // Comprobamos si el rol del usuario
    // está incluido entre los roles permitidos.
    if (!allowedRoles.includes(auth.role as UserRole)) {

      // El usuario está autenticado,
      // pero no tiene permisos suficientes.
      res.status(403).json({
        status: 'error',
        message: 'No tienes permisos para realizar esta operación',
      })
      return
    }

    // El usuario tiene autorización.
    // Continuamos hacia el siguiente middleware
    // o hacia el controlador de la ruta.
    next()
  }
}
