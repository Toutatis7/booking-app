
/*
 * BOOKING SAAS - TENANT MIDDLEWARE
 *
 * Comprueba que el usuario autenticado
 * pertenece a una empresa.
 */

// Importamos los tipos de Express.
import type { Request, Response, NextFunction } from 'express'

// Importamos la estructura de autenticación.
import type { AuthPayload } from './auth.middleware.js'

// --------------------------------------------------
// MIDDLEWARE DE EMPRESA
// --------------------------------------------------

/*
 * Este middleware debe ejecutarse después de authenticate.
 *
 * Su función es impedir que usuarios sin empresa
 * accedan a las rutas de datos de negocio.
 */

export function requireCompany(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {

  // Recuperamos los datos del usuario autenticado.
  const auth = res.locals.auth as AuthPayload | undefined

  // Si no existe autenticación, rechazamos el acceso.
  if (!auth) {
    res.status(401).json({
      status: 'error',
      message: 'Debes iniciar sesión para continuar',
    })
    return
  }

  // Comprobamos que el usuario tenga una empresa asociada.
  if (!auth.companyId) {
    res.status(403).json({
      status: 'error',
      message: 'Tu usuario no pertenece a ninguna empresa',
    })
    return
  }

  // Guardamos el identificador de empresa en los datos
  // locales de la respuesta para utilizarlo en los controladores.
  res.locals.companyId = auth.companyId

  // El usuario tiene una empresa.
  // Continuamos con el siguiente middleware.
  next()
}
