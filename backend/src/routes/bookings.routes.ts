
/*
 * BOOKING SAAS - BOOKINGS ROUTES
 *
 * Define las direcciones HTTP para gestionar reservas.
 */

// Importamos Router de Express.
import { Router } from 'express'

// Importamos los controladores de reservas.
import {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
} from '../controllers/bookings.controller.js'

// Importamos el middleware de autenticación.
import { authenticate } from '../middleware/auth.middleware.js'

// Importamos el middleware que exige pertenecer a una empresa.
import { requireCompany } from '../middleware/tenant.middleware.js'

// Creamos un router independiente para reservas.
const bookingsRouter = Router()

// Protegemos todas las rutas.
// El usuario debe estar autenticado y pertenecer a una empresa.
bookingsRouter.use(authenticate, requireCompany)

// --------------------------------------------------
// CONSULTAR RESERVAS
// --------------------------------------------------

// GET /api/bookings
bookingsRouter.get('/', getBookings)

// GET /api/bookings/:id
bookingsRouter.get('/:id', getBookingById)

// --------------------------------------------------
// CREAR RESERVAS
// --------------------------------------------------

// POST /api/bookings
bookingsRouter.post('/', createBooking)

// --------------------------------------------------
// MODIFICAR RESERVAS
// --------------------------------------------------

// PUT /api/bookings/:id
bookingsRouter.put('/:id', updateBooking)

// --------------------------------------------------
// CANCELAR RESERVAS
// --------------------------------------------------

// DELETE /api/bookings/:id
bookingsRouter.delete('/:id', deleteBooking)

// Exportamos el router para utilizarlo en index.ts.
export default bookingsRouter
