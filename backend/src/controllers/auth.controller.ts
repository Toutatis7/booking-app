
/*
 * BOOKING SAAS - AUTH CONTROLLER
 *
 * Gestiona las operaciones de autenticación
 * de los usuarios de nuestra aplicación.
 */

// Importamos Express para gestionar las peticiones HTTP.
import type { Request, Response } from 'express'

// Importamos bcrypt para comprobar las contraseñas.
import bcrypt from 'bcryptjs'

// Importamos JWT para generar tokens de autenticación.
import jwt from 'jsonwebtoken'

// Importamos nuestra conexión con PostgreSQL mediante Prisma.
import { prisma } from '../lib/prisma.js'

// Importamos el esquema de validación del login.
import { loginSchema } from '../schemas/auth.schema.js'

// --------------------------------------------------
// INICIO DE SESIÓN
// --------------------------------------------------

/**
 * Autentica a un usuario mediante su correo y contraseña.
 */
export async function login(
  req: Request,
  res: Response,
): Promise<void> {

  try {

    // Validamos los datos recibidos desde React.
    const validation = loginSchema.safeParse(req.body)

    // Si los datos no cumplen las reglas, devolvemos un error.
    if (!validation.success) {
      res.status(400).json({
        status: 'error',
        message: 'Los datos enviados no son válidos',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
      return
    }

    // Recuperamos los datos que ya han sido validados.
    const { email, password } = validation.data

    // Buscamos al usuario por su correo electrónico.
    // Convertimos el correo a minúsculas para evitar
    // diferencias entre mayúsculas y minúsculas.
    const user = await prisma.user.findUnique({
      where: {
        email: email.toLowerCase(),
      },
    })

    // Si el usuario no existe o está desactivado,
    // rechazamos el acceso.
    if (!user || !user.isActive) {
      res.status(401).json({
        status: 'error',
        message: 'Credenciales incorrectas',
      })
      return
    }

    // Comprobamos la contraseña recibida
    // contra el hash almacenado en PostgreSQL.
    const passwordIsValid = await bcrypt.compare(
      password,
      user.passwordHash,
    )

    // Si la contraseña no coincide, rechazamos el acceso.
    if (!passwordIsValid) {
      res.status(401).json({
        status: 'error',
        message: 'Credenciales incorrectas',
      })
      return
    }

    // Comprobamos que exista el secreto JWT.
    const jwtSecret = process.env.JWT_SECRET

    if (!jwtSecret) {
      throw new Error('JWT_SECRET no está configurado')
    }

    // Generamos el token con los datos necesarios
    // para identificar al usuario y su empresa.
    const token = jwt.sign(
      {
        sub: user.id,
        companyId: user.companyId,
        role: user.role,
      },
      jwtSecret,
      {
        expiresIn: '1h',
      },
    )

    // Guardamos el token en una cookie protegida.
    res.cookie('booking_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
      path: '/',
    })

    // Respondemos con los datos públicos del usuario.
    // Nunca enviamos passwordHash al frontend.
    res.status(200).json({
      status: 'ok',
      message: 'Inicio de sesión correcto',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
      },
    })

  } catch (error) {

    // Registramos el error en el backend para poder investigarlo.
    console.error('Error durante el inicio de sesión:', error)

    // Devolvemos un error genérico al cliente.
    res.status(500).json({
      status: 'error',
      message: 'Error interno durante la autenticación',
    })
  }
}

// --------------------------------------------------
// CONSULTAR LA SESIÓN ACTUAL
// --------------------------------------------------

/**
 * Recupera los datos del usuario que ha iniciado sesión.
 */
export async function getCurrentUser(
  _req: Request,
  res: Response,
): Promise<void> {

  try {

    // Recuperamos la información validada por el middleware JWT.
    const auth = res.locals.auth as {
      userId: string
      companyId: string | null
      role: string
    }

    // Buscamos al usuario en PostgreSQL.
    // También recuperamos la empresa a la que pertenece.
    const user = await prisma.user.findUnique({
      where: {
        id: auth.userId,
      },
      include: {
        company: true,
      },
    })

    // Comprobamos que el usuario siga existiendo
    // y que su cuenta continúe activa.
    if (!user || !user.isActive) {
      res.status(401).json({
        status: 'error',
        message: 'El usuario ya no está autorizado',
      })
      return
    }

    // Respondemos con los datos públicos del usuario.
    res.status(200).json({
      status: 'ok',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
        company: user.company
          ? {
              id: user.company.id,
              name: user.company.name,
              slug: user.company.slug,
            }
          : null,
      },
    })

  } catch (error) {

    // Registramos los errores internos.
    console.error('Error al consultar la sesión:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo consultar la sesión',
    })
  }
}
// --------------------------------------------------
// CIERRE DE SESIÓN
// --------------------------------------------------
export function logout(_req: Request, res: Response): void {
  // Eliminamos la cookie que contiene el token JWT.
  res.clearCookie('booking_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  // Confirmamos que la sesión se ha cerrado.
  res.status(200).json({
    status: 'ok',
    message: 'Sesión cerrada correctamente',
  })
}
