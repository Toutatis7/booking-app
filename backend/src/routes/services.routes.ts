
/*
 * BOOKING SAAS - SERVICES ROUTES
 *
 * Define las direcciones HTTP para gestionar servicios.
 */

// Importamos Router de Express.
import { Router } from 'express'

// Importamos los controladores de servicios.
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../controllers/services.controller.js'

// Importamos el middleware de autenticación.
import { authenticate } from '../middleware/auth.middleware.js'

// Importamos el middleware que exige pertenecer a una empresa.
import { requireCompany } from '../middleware/tenant.middleware.js'

// Creamos un router independiente para servicios.
const servicesRouter = Router()

// Protegemos todas las rutas.
// El usuario debe estar autenticado y pertenecer a una empresa.
servicesRouter.use(authenticate, requireCompany)

// --------------------------------------------------
// CONSULTAR SERVICIOS
// --------------------------------------------------

// GET /api/services
servicesRouter.get('/', getServices)

// GET /api/services/:id
servicesRouter.get('/:id', getServiceById)

// --------------------------------------------------
// CREAR SERVICIOS
// --------------------------------------------------

// POST /api/services
servicesRouter.post('/', createService)

// --------------------------------------------------
// MODIFICAR SERVICIOS
// --------------------------------------------------

// PUT /api/services/:id
servicesRouter.put('/:id', updateService)

// --------------------------------------------------
// DESACTIVAR SERVICIOS
// --------------------------------------------------

// DELETE /api/services/:id
servicesRouter.delete('/:id', deleteService)

// Exportamos el router para utilizarlo en index.ts.
export default servicesRouter
