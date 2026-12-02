
/*
 * BOOKING SAAS - AUTH MIDDLEWARE
 *
 * Comprueba que las peticiones a rutas privadas
 * contienen un token JWT válido.
 */

// Importamos los tipos de Express.
import type { Request, Response, NextFunction } from 'express'

// Importamos JWT para verificar los tokens.
import jwt from 'jsonwebtoken'

// --------------------------------------------------
// TIPO DE DATOS DEL TOKEN
// --------------------------------------------------

// Define la información que esperamos encontrar
// dentro del token JWT.
export interface AuthPayload {
  userId: string
  companyId: string | null
  role: string
}

// --------------------------------------------------
// MIDDLEWARE DE AUTENTICACIÓN
// --------------------------------------------------

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {

  // Recuperamos el token de la cookie.
  const token = req.cookies?.booking_token

  // Si no existe el token, rechazamos la petición.
  if (!token) {
    res.status(401).json({
      status: 'error',
      message: 'No has iniciado sesión',
    })
    return
  }

  // Recuperamos el secreto utilizado para firmar los JWT.
  const jwtSecret = process.env.JWT_SECRET

  // Comprobamos que el secreto esté configurado.
  if (!jwtSecret) {
    res.status(500).json({
      status: 'error',
      message: 'Configuración de autenticación incorrecta',
    })
    return
  }

  try {

    // Verificamos la firma y la validez del token.
    const decoded = jwt.verify(token, jwtSecret)

    // Comprobamos que el contenido sea un objeto.
    if (typeof decoded === 'string') {
      res.status(401).json({
        status: 'error',
        message: 'Token no válido',
      })
      return
    }

    // Recuperamos los datos del token.
    const userId = decoded.sub
    const companyId = decoded.companyId
    const role = decoded.role

    // Comprobamos que contenga los datos necesarios.
    if (
      typeof userId !== 'string' ||
      (companyId !== null && typeof companyId !== 'string') ||
      typeof role !== 'string'
    ) {
      res.status(401).json({
        status: 'error',
        message: 'Contenido del token no válido',
      })
      return
    }

    // Guardamos los datos autenticados en res.locals.
    // Los siguientes controladores podrán utilizarlos.
    res.locals.auth = {
      userId,
      companyId,
      role,
    } satisfies AuthPayload

    // Continuamos con la siguiente función de Express.
    next()

  } catch {

    // Si el token ha caducado o no es válido,
    // impedimos el acceso.
    res.status(401).json({
      status: 'error',
      message: 'Sesión no válida o expirada',
    })
  }
}
