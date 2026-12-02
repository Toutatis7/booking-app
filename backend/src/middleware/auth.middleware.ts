
/*
 * BOOKING SAAS - AUTH MIDDLEWARE
 *
 * Comprueba que las peticiones a rutas privadas
 * contienen un token JWT válido.
 *
 * Además, consulta PostgreSQL para recuperar
 * los datos actuales del usuario.
 */

// Importamos los tipos de Express.
import type { Request, Response, NextFunction } from 'express'

import 'cookie-parser'

// Importamos JWT para verificar el token.
import jwt from 'jsonwebtoken'

// Importamos nuestra conexión con Prisma.
import { prisma } from '../lib/prisma.js'

// --------------------------------------------------
// ESTRUCTURA DE LOS DATOS DE AUTENTICACIÓN
// --------------------------------------------------

export interface AuthPayload {
  userId: string
  companyId: string | null
  role: string
}

// --------------------------------------------------
// MIDDLEWARE DE AUTENTICACIÓN
// --------------------------------------------------

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {

  // Recuperamos la cookie que contiene el JWT.
  const token = req.cookies?.booking_token

  // Si no existe el token, no hay sesión.
  if (!token) {
    res.status(401).json({
      status: 'error',
      message: 'No has iniciado sesión',
    })
    return
  }

  // Recuperamos la clave secreta utilizada para firmar JWT.
  const jwtSecret = process.env.JWT_SECRET

  // Comprobamos que exista la configuración.
  if (!jwtSecret) {
    res.status(500).json({
      status: 'error',
      message: 'Configuración de autenticación incorrecta',
    })
    return
  }

  // ------------------------------------------------
  // 1. VERIFICAR EL TOKEN JWT
  // ------------------------------------------------

  let decoded: jwt.JwtPayload

  try {
    // Comprobamos la firma y la validez del token.
    const verified = jwt.verify(token, jwtSecret)

    // El contenido debe ser un objeto, no un texto.
    if (typeof verified === 'string') {
      res.status(401).json({
        status: 'error',
        message: 'Token no válido',
      })
      return
    }

    decoded = verified

  } catch {
    // El token es inválido o ha caducado.
    res.status(401).json({
      status: 'error',
      message: 'Sesión no válida o expirada',
    })
    return
  }

  // Recuperamos el identificador del usuario del token.
  const userId = decoded.sub

  // Comprobamos que exista y sea válido.
  if (typeof userId !== 'string') {
    res.status(401).json({
      status: 'error',
      message: 'Identificador de usuario no válido',
    })
    return
  }

  // ------------------------------------------------
  // 2. CONSULTAR EL USUARIO EN POSTGRESQL
  // ------------------------------------------------

  try {

    // Buscamos el usuario directamente en la base de datos.
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        role: true,
        companyId: true,
        isActive: true,

        // También comprobamos el estado de su empresa.
        company: {
          select: {
            isActive: true,
          },
        },
      },
    })

    // Si el usuario no existe o está desactivado,
    // rechazamos el acceso.
    if (!user || !user.isActive) {
      res.status(401).json({
        status: 'error',
        message: 'El usuario no existe o está desactivado',
      })
      return
    }

    // Si pertenece a una empresa desactivada,
    // no permitimos continuar.
    if (user.companyId && !user.company?.isActive) {
      res.status(403).json({
        status: 'error',
        message: 'La empresa no está activa',
      })
      return
    }

    // ------------------------------------------------
    // 3. GUARDAR LOS DATOS ACTUALES DEL USUARIO
    // ------------------------------------------------

    // Utilizamos los datos de PostgreSQL,
    // no los datos de rol o empresa del JWT.
    res.locals.auth = {
      userId: user.id,
      companyId: user.companyId,
      role: user.role,
    } satisfies AuthPayload

    // El usuario está autenticado.
    // Continuamos con el siguiente middleware.
    next()

  } catch (error) {

    // Si falla la consulta a PostgreSQL,
    // trasladamos el error a Express.
    next(error)
  }
}
