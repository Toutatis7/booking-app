
/*
 * BOOKING SAAS - AUTH ROUTES
 *
 * Define las direcciones HTTP relacionadas
 * con la autenticación de usuarios.
 */

// Importamos Router de Express.
import { Router } from 'express'

// Importamos los controladores de autenticación.
import {
  login,
  getCurrentUser,
  logout,
} from '../controllers/auth.controller.js'

// Importamos el middleware que protege las rutas.
import { authenticate } from '../middleware/auth.middleware.js'

// Creamos un router independiente.
const authRouter = Router()

// --------------------------------------------------
// RUTA DE INICIO DE SESIÓN
// --------------------------------------------------

// POST /api/auth/login
// Recibe el correo y la contraseña del usuario.
authRouter.post('/login', login)

// GET /api/auth/me
// Devuelve los datos del usuario autenticado.
// authenticate comprueba primero que el JWT sea válido.
authRouter.get('/me', authenticate, getCurrentUser)

// POST /api/auth/logout
// Elimina la cookie y cierra la sesión del usuario.
authRouter.post('/logout', logout)

// Exportamos el router para utilizarlo en index.ts.
export default authRouter
