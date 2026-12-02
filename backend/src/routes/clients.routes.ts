
/*
 * BOOKING SAAS - CLIENTS ROUTES
 *
 * Define las direcciones HTTP para gestionar clientes.
 */

// Importamos Router de Express.
import { Router } from 'express'

// Importamos los controladores de clientes.
import {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
} from '../controllers/clients.controller.js'

// Importamos el middleware de autenticación.
import { authenticate } from '../middleware/auth.middleware.js'

// Importamos el middleware que exige pertenecer a una empresa.
import { requireCompany } from '../middleware/tenant.middleware.js'

// Creamos un router independiente para clientes.
const clientsRouter = Router()

// --------------------------------------------------
// PROTECCIÓN DE TODAS LAS RUTAS
// --------------------------------------------------

// Antes de ejecutar cualquier operación:
//
// 1. Comprobamos que el usuario haya iniciado sesión.
// 2. Comprobamos que pertenezca a una empresa.
//
// Así evitamos que usuarios no autenticados o sin empresa
// puedan acceder a los datos de clientes.
clientsRouter.use(authenticate, requireCompany)

// --------------------------------------------------
// CONSULTAR CLIENTES
// --------------------------------------------------

// GET /api/clients
clientsRouter.get('/', getClients)

// GET /api/clients/:id
clientsRouter.get('/:id', getClientById)

// --------------------------------------------------
// CREAR CLIENTES
// --------------------------------------------------

// POST /api/clients
clientsRouter.post('/', createClient)

// --------------------------------------------------
// MODIFICAR CLIENTES
// --------------------------------------------------

// PUT /api/clients/:id
clientsRouter.put('/:id', updateClient)

// --------------------------------------------------
// DESACTIVAR CLIENTES
// --------------------------------------------------

// DELETE /api/clients/:id
clientsRouter.delete('/:id', deleteClient)

// Exportamos el router para utilizarlo en index.ts.
export default clientsRouter
