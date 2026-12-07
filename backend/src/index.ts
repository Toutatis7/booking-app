
/*
 * BOOKING SAAS - BACKEND
 * Nuestro primer servidor utilizando Node.js y Express.
 */

// Importamos Express para crear nuestro servidor HTTP.
import express from 'express'

// Importamos CORS para permitir futuras peticiones desde React.
import cors from 'cors'

// Importamos dotenv para leer las variables de entorno.
import dotenv from 'dotenv'

// Importamos el middleware que permite leer las cookies HTTP.
import cookieParser from 'cookie-parser'

// Importamos nuestra instancia de Prisma.
import { prisma } from './lib/prisma.js'

// Importamos las rutas de autenticación.
import authRouter from './routes/auth.routes.js'

// Importamos las rutas de gestión de clientes.
import clientsRouter from './routes/clients.routes.js'

// Importamos las rutas de gestión de servicios.
import servicesRouter from './routes/services.routes.js'

// Importamos las rutas de gestión de reservas.
import bookingsRouter from './routes/bookings.routes.js'


// Cargamos las variables definidas en el archivo .env.
dotenv.config()

// Creamos nuestra aplicación Express.
const app = express()

// Definimos el puerto del servidor.
// Si PORT no está definido, utilizamos el puerto 3000.
const PORT = process.env.PORT || 3000

// Permitimos las peticiones desde otros orígenes.
app.use(cors())

// Permitimos recibir y procesar datos en formato JSON.
app.use(express.json())

// Permitimos que Express pueda leer las cookies recibidas.
app.use(cookieParser())

// Registramos las rutas de autenticación.
// Todas las rutas comenzarán por /api/auth.
app.use('/api/auth', authRouter)

// Registramos las rutas de clientes.
app.use('/api/clients', clientsRouter)

// Registramos las rutas de servicios.
app.use('/api/services', servicesRouter)

// Registramos las rutas de reservas.
app.use('/api/bookings', bookingsRouter)

// --------------------------------------------------
// RUTA DE COMPROBACIÓN (HEALTH CHECK)
// --------------------------------------------------

// Definimos una ruta GET para comprobar que la API funciona.
app.get('/api/health', (_req, res) => {
  // Respondemos con código HTTP 200 (operación correcta).
  res.status(200).json({
    status: 'ok',
    message: 'Booking API funcionando',
  })
})

// --------------------------------------------------
// RUTA DE COMPROBACIÓN DE POSTGRESQL
// --------------------------------------------------

// Comprobamos que Express puede consultar PostgreSQL.
app.get('/api/health/database', async (_req, res) => {
  try {
    // Ejecutamos una consulta SQL sencilla.
    await prisma.$queryRaw`SELECT 1`

    // Respondemos indicando que la base de datos funciona.
    res.status(200).json({
      status: 'ok',
      database: 'connected',
      message: 'Conexión con PostgreSQL correcta',
    })
  } catch (error) {
    // Mostramos el error en la terminal.
    console.error('Error de conexión con PostgreSQL:', error)

    // Informamos de que la base de datos no está disponible.
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      message: 'No se pudo conectar con PostgreSQL',
    })
  }
})

// --------------------------------------------------
// INICIAR SERVIDOR
// --------------------------------------------------

// Ponemos el servidor a escuchar peticiones HTTP.
app.listen(PORT, () => {
  // Mostramos un mensaje en la terminal.
  console.log(`Booking API funcionando en http://localhost:${PORT}`)
})
