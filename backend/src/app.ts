
/*
 * BOOKING SAAS - APLICACIÓN EXPRESS
 *
 * Configuramos Express y registramos los middleware y las rutas.
 * No arrancamos el servidor aquí: eso se hará desde index.ts.
 */

// Importamos Express para crear nuestra aplicación HTTP.
import express from 'express'

// Importamos CORS para permitir peticiones desde otros orígenes.
import cors from 'cors'

// Importamos el middleware para leer las cookies HTTP.
import cookieParser from 'cookie-parser'

// Importamos nuestra instancia de Prisma.
import { prisma } from './lib/prisma.js'

// Importamos las rutas de autenticación.
import authRouter from './routes/auth.routes.js'

// Importamos las rutas de clientes.
import clientsRouter from './routes/clients.routes.js'

// Importamos las rutas de servicios.
import servicesRouter from './routes/services.routes.js'

// Importamos las rutas de reservas.
import bookingsRouter from './routes/bookings.routes.js'

// Creamos nuestra aplicación Express.
const app = express()

// Permitimos las peticiones desde otros orígenes.
app.use(cors())

// Permitimos recibir y procesar datos en formato JSON.
app.use(express.json())

// Permitimos que Express pueda leer las cookies recibidas.
app.use(cookieParser())

// Registramos las rutas de autenticación.
app.use('/api/auth', authRouter)

// Registramos las rutas de clientes.
app.use('/api/clients', clientsRouter)

// Registramos las rutas de servicios.
app.use('/api/services', servicesRouter)

// Registramos las rutas de reservas.
app.use('/api/bookings', bookingsRouter)

// Ruta para comprobar que la API funciona.
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Booking API funcionando',
  })
})

// Ruta para comprobar la conexión con PostgreSQL.
app.get('/api/health/database', async (_req, res) => {
  try {
    // Ejecutamos una consulta SQL sencilla.
    await prisma.$queryRaw`SELECT 1`

    res.status(200).json({
      status: 'ok',
      database: 'connected',
      message: 'Conexión con PostgreSQL correcta',
    })
  } catch (error) {
    console.error('Error de conexión con PostgreSQL:', error)

    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      message: 'No se pudo conectar con PostgreSQL',
    })
  }
})

// Exportamos la aplicación para utilizarla desde index.ts y desde las pruebas.
export default app
