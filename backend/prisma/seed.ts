/*
 * BOOKING SAAS - SEED
 * Crea los datos iniciales de nuestra aplicación.
 */

// Cargamos las variables del archivo .env.
import 'dotenv/config'

// Importamos bcrypt para proteger las contraseñas.
import bcrypt from 'bcryptjs'

// Importamos Prisma y los roles de usuario.
import { PrismaClient, UserRole } from '../generated/prisma/client.js'

// Creamos el adaptador PostgreSQL.
import { PrismaPg } from '@prisma/adapter-pg'

// Recuperamos la dirección de conexión.
const connectionString = process.env.DATABASE_URL

// Comprobamos que exista la conexión.
if (!connectionString) {
  throw new Error('Falta DATABASE_URL en el archivo .env')
}

// Creamos el adaptador.
const adapter = new PrismaPg({
  connectionString,
})

// Creamos el cliente Prisma.
const prisma = new PrismaClient({
  adapter,
})

// Función principal que crea los datos iniciales.
async function main() {
  // Recuperamos las credenciales del usuario administrador.
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD

  // Evitamos utilizar contraseñas predeterminadas.
  if (!email || !password) {
    throw new Error(
      'Debes configurar SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD en .env',
    )
  }

  // Generamos un hash de la contraseña.
  // El número 12 representa el coste del cálculo de bcrypt.
  const passwordHash = await bcrypt.hash(password, 12)

  // Creamos la empresa o recuperamos la existente.
  const company = await prisma.company.upsert({
    where: {
      slug: 'booking-demo',
    },
    update: {
      name: 'Booking Demo',
    },
    create: {
      name: 'Booking Demo',
      slug: 'booking-demo',
      email,
    },
  })

  // Creamos el usuario propietario o actualizamos el existente.
  const user = await prisma.user.upsert({
    where: {
      email,
    },
    update: {
      name: 'Administrador',
      passwordHash,
      role: UserRole.OWNER,
      companyId: company.id,
    },
    create: {
      name: 'Administrador',
      email,
      passwordHash,
      role: UserRole.OWNER,
      companyId: company.id,
    },
  })

  // Mostramos información sin revelar la contraseña.
  console.log('Datos iniciales creados correctamente')
  console.log(`Empresa: ${company.name}`)
  console.log(`Usuario: ${user.email}`)
  console.log(`Rol: ${user.role}`)
}

// Ejecutamos el proceso y cerramos la conexión.
main()
  .catch((error) => {
    console.error('Error al crear los datos iniciales:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })