
/*
 * BOOKING SAAS - TEST STAFF USER
 *
 * Crea un usuario STAFF para comprobar
 * los permisos de autorización.
 */

// Cargamos las variables del archivo .env.
import 'dotenv/config'

// Importamos bcrypt para cifrar la contraseña.
import bcrypt from 'bcryptjs'

// Importamos Prisma y el enum de roles.
import { PrismaClient, UserRole } from '../generated/prisma/client.js'

// Importamos el adaptador PostgreSQL.
import { PrismaPg } from '@prisma/adapter-pg'

// Recuperamos la conexión a PostgreSQL.
const connectionString = process.env.DATABASE_URL

// Comprobamos que exista la conexión.
if (!connectionString) {
  throw new Error('Falta DATABASE_URL en el archivo .env')
}

// Creamos el adaptador de PostgreSQL.
const adapter = new PrismaPg({ connectionString })

// Inicializamos Prisma.
const prisma = new PrismaClient({ adapter })

async function main() {

  // Recuperamos las credenciales del usuario STAFF.
  const email = process.env.SEED_STAFF_EMAIL
  const password = process.env.SEED_STAFF_PASSWORD

  // Comprobamos que las variables estén configuradas.
  if (!email || !password) {
    throw new Error(
      'Debes configurar SEED_STAFF_EMAIL y SEED_STAFF_PASSWORD',
    )
  }

  // Buscamos nuestra empresa de pruebas.
  const company = await prisma.company.findUnique({
    where: {
      slug: 'booking-demo',
    },
  })

  // No creamos usuarios si la empresa no existe.
  if (!company) {
    throw new Error('No se ha encontrado la empresa Booking Demo')
  }

  // Ciframos la contraseña con bcrypt.
  const passwordHash = await bcrypt.hash(password, 12)

  // Creamos el usuario o actualizamos el existente.
  const staff = await prisma.user.upsert({
    where: {
      email: email.toLowerCase(),
    },
    update: {
      name: 'Empleado de pruebas',
      passwordHash,
      role: UserRole.STAFF,
      companyId: company.id,
      isActive: true,
    },
    create: {
      name: 'Empleado de pruebas',
      email: email.toLowerCase(),
      passwordHash,
      role: UserRole.STAFF,
      companyId: company.id,
    },
  })

  // Mostramos información sin revelar la contraseña.
  console.log('Usuario de pruebas creado correctamente')
  console.log(`Nombre: ${staff.name}`)
  console.log(`Correo: ${staff.email}`)
  console.log(`Rol: ${staff.role}`)
  console.log(`Empresa: ${company.name}`)
}

// Ejecutamos el proceso.
main()
  .catch((error) => {
    console.error('Error al crear el usuario STAFF:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    // Cerramos la conexión con PostgreSQL.
    await prisma.$disconnect()
  })
