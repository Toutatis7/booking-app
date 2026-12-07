
/*
 * BOOKING SAAS - BOOKING AVAILABILITY
 *
 * Comprueba que una reserva no se solape con otra
 * reserva activa de la misma empresa y fecha.
 */

// Importamos la conexión con PostgreSQL mediante Prisma.
import { prisma } from '../lib/prisma.js'

// Resultado posible de la comprobación de disponibilidad.
export type BookingAvailabilityResult =
  | 'AVAILABLE'
  | 'OUT_OF_DAY'
  | 'CONFLICT'

// Datos necesarios para comprobar la disponibilidad.
type CheckBookingAvailabilityParams = {
  companyId: string
  date: string
  time: string
  duration: number
  status: 'CONFIRMED' | 'PENDING' | 'CANCELLED'
  excludeBookingId?: string
}

// Convierte una hora HH:mm en minutos desde medianoche.
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)

  return hours * 60 + minutes
}

/**
 * Comprueba si una reserva puede ocupar el intervalo solicitado.
 */
export async function checkBookingAvailability({
  companyId,
  date,
  time,
  duration,
  status,
  excludeBookingId,
}: CheckBookingAvailabilityParams): Promise<BookingAvailabilityResult> {
  // Calculamos el inicio y el final de la nueva reserva.
  const newBookingStart = timeToMinutes(time)
  const newBookingEnd = newBookingStart + duration

  // Una reserva no puede terminar después de medianoche.
  if (newBookingEnd > 24 * 60) {
    return 'OUT_OF_DAY'
  }

  // Las reservas canceladas no ocupan disponibilidad.
  if (status === 'CANCELLED') {
    return 'AVAILABLE'
  }

  // Buscamos reservas de la misma empresa y fecha.
  const existingBookings = await prisma.booking.findMany({
    where: {
      companyId,
      date: new Date(`${date}T00:00:00.000Z`),
      status: {
        not: 'CANCELLED',
      },

      // Al editar, excluimos la propia reserva.
      ...(excludeBookingId
        ? {
            id: {
              not: excludeBookingId,
            },
          }
        : {}),
    },
    select: {
      time: true,
      duration: true,
    },
  })

  // Comprobamos si existe algún intervalo incompatible.
  const hasConflict = existingBookings.some((booking) => {
    // Calculamos el intervalo de la reserva existente.
    const existingBookingStart = timeToMinutes(booking.time)
    const existingBookingEnd =
      existingBookingStart + booking.duration

    // Comprobamos si ambos intervalos se solapan.
    return (
      newBookingStart < existingBookingEnd &&
      newBookingEnd > existingBookingStart
    )
  })

  // Devolvemos el resultado de la comprobación.
  return hasConflict ? 'CONFLICT' : 'AVAILABLE'
}
