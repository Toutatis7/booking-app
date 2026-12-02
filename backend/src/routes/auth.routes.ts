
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
// INICIO DE SESIÓN
// --------------------------------------------------

// POST /api/auth/login

authRouter.post('/login', login)

// --------------------------------------------------
// CONSULTAR LA SESIÓN ACTUAL
// --------------------------------------------------

// GET /api/auth/me

authRouter.get('/me', authenticate, getCurrentUser)

// --------------------------------------------------
// CIERRE DE SESIÓN
// --------------------------------------------------

// POST /api/auth/logout

authRouter.post('/logout', logout)

// Exportamos el router para utilizarlo en index.ts.
export default authRouter
