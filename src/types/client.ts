
/*
 * BOOKING SAAS - CLIENT TYPE
 *
 * Define la estructura de los clientes
 * que utilizaremos en el frontend.
 */

// Representa un cliente recibido desde nuestra API.
export type Client = {
  // Identificador generado por Prisma.
  id: string

  // Nombre completo del cliente.
  name: string

  // Correo electrónico.
  // El frontend utilizará una cadena vacía si no existe.
  email: string

  // Número de teléfono.
  // El frontend utilizará una cadena vacía si no existe.
  phone: string

  // Fecha de creación del cliente.
  createdAt: string
}

// Datos necesarios para crear o modificar un cliente.
// El identificador y la fecha los gestiona el backend.
export type ClientInput = {
  name: string
  email: string
  phone: string
}
