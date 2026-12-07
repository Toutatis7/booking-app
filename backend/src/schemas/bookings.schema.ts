
/*
 * BOOKING SAAS - BOOKINGS SCHEMA
 *
 * Define las reglas de validación de los datos
 * que recibimos cuando trabajamos con reservas.
 */

// Importamos Zod para validar los datos.
import { z } from 'zod'

// --------------------------------------------------
// VALIDACIÓN PARA CREAR RESERVAS
// --------------------------------------------------

export const createBookingSchema = z.object({

  // Identificador del cliente asociado a la reserva.
  clientId: z.string()
    .trim()
    .min(1, 'Debes seleccionar un cliente'),

  // Identificador del servicio asociado a la reserva.
  serviceId: z.string()
    .trim()
    .min(1, 'Debes seleccionar un servicio'),

  // Fecha de la reserva en formato YYYY-MM-DD.
  // z.iso.date() comprueba que sea una fecha ISO válida.
  date: z.iso.date({
    error: 'La fecha debe tener un formato válido (YYYY-MM-DD)',
  }),

  // Hora de la reserva en formato de 24 horas HH:mm.
  time: z.string()
    .regex(
      /^([01]\d|2[0-3]):[0-5]\d$/,
      'La hora debe tener un formato válido (HH:mm)',
    ),

  // Estado inicial de la reserva.
  // Si no se especifica, estará pendiente por defecto.
  status: z.enum([
    'CONFIRMED',
    'PENDING',
    'CANCELLED',
  ]).default('PENDING'),

}).strict()

// --------------------------------------------------
// VALIDACIÓN PARA MODIFICAR RESERVAS
// --------------------------------------------------

// Permitimos modificar uno o varios campos,
// pero exigimos que se envíe al menos uno.
export const updateBookingSchema = createBookingSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'Debes proporcionar al menos un campo para modificar',
  )

// --------------------------------------------------
// TIPOS TYPESCRIPT
// --------------------------------------------------

// Generamos los tipos a partir de los esquemas Zod.
export type CreateBookingInput = z.infer<typeof createBookingSchema>

export type UpdateBookingInput = z.infer<typeof updateBookingSchema>
