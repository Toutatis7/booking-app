// Importamos dotenv para cargar las variables del archivo .env.
import 'dotenv/config'

// Importamos el adaptador que permite conectar Prisma con PostgreSQL.
import { PrismaPg } from '@prisma/adapter-pg'

// Importamos PrismaClient desde el cliente que hemos generado.
import { PrismaClient } from '../../generated/prisma/client.js'

// Recuperamos la dirección de conexión definida en backend/.env.
const connectionString = process.env.DATABASE_URL

// Comprobamos que exista la variable de conexión.
if (!connectionString) {
  throw new Error('No se ha encontrado DATABASE_URL en el archivo .env')
}

// Creamos el adaptador PostgreSQL utilizando nuestra conexión.
const adapter = new PrismaPg({
  connectionString,
})

// Creamos una única instancia de Prisma Client.
export const prisma = new PrismaClient({
  adapter,
})