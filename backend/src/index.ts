
/*
 * BOOKING SAAS - PUNTO DE ENTRADA DEL SERVIDOR
 *
 * Importamos la aplicación Express y ponemos el servidor en marcha.
 */

// Importamos dotenv para cargar las variables de entorno.
import dotenv from 'dotenv'

// Importamos nuestra aplicación Express ya configurada.
import app from './app.js'

// Cargamos las variables definidas en backend/.env.
dotenv.config()

// Definimos el puerto del servidor.
// Si PORT no está definido, utilizamos el puerto 3000.
const PORT = process.env.PORT || 3000

// Ponemos el servidor a escuchar peticiones HTTP.
app.listen(PORT, () => {
  console.log(`Booking API funcionando en http://localhost:${PORT}`)
})
