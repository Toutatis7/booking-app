
/*
 * BOOKING SAAS - BOOKING SERVICE
 *
 * Centraliza las operaciones de reservas
 * y las comunica con nuestra API Express.
 */

import { apiRequest } from './api'

import type { Booking, BookingStatus } from '../types/booking'

// Estados que utiliza el backend de Prisma.
type ApiBookingStatus =
  | 'CONFIRMED'
  | 'PENDING'
  | 'CANCELLED'

// Estructura de una reserva tal como la devuelve Prisma.
type ApiBooking = {
  id: string
  clientId: string
  serviceId: string
  clientName: string
  serviceName: string
  date: string
  time: string
  status: ApiBookingStatus
  duration: number
  price: number
}

// Respuesta al consultar todas las reservas.
type BookingsResponse = {
  status: string
  bookings: ApiBooking[]
}

// Respuesta de una operación individual.
type BookingResponse = {
  status: string
  message: string
  booking: ApiBooking
}

// Respuesta de una cancelación.
type BookingDeleteResponse = {
  status: string
  message: string
}

// Datos necesarios para crear o actualizar una reserva.
export type BookingInput = Omit<Booking, 'id'>

// --------------------------------------------------
// CONVERSIÓN DE ESTADOS
// --------------------------------------------------

// Convertimos los estados de PostgreSQL al frontend.
function normalizeStatus(status: ApiBookingStatus): BookingStatus {
  switch (status) {
    case 'CONFIRMED':
      return 'Confirmada'

    case 'PENDING':
      return 'Pendiente'

    case 'CANCELLED':
      return 'Cancelada'
  }
}

// Convertimos los estados del frontend a PostgreSQL.
function toApiStatus(status: BookingStatus): ApiBookingStatus {
  switch (status) {
    case 'Confirmada':
      return 'CONFIRMED'

    case 'Pendiente':
      return 'PENDING'

    case 'Cancelada':
      return 'CANCELLED'

    default:
      throw new Error(`Estado de reserva no válido: ${status}`)
  }
}

// --------------------------------------------------
// NORMALIZACIÓN DE RESERVAS
// --------------------------------------------------

// Adaptamos los datos del backend al modelo del frontend.
function normalizeBooking(booking: ApiBooking): Booking {
  return {
    id: booking.id,
    clientId: booking.clientId,
    client: booking.clientName,
    serviceId: booking.serviceId,
    service: booking.serviceName,
    date: booking.date.slice(0, 10),
    time: booking.time,
    status: normalizeStatus(booking.status),
  }
}

// --------------------------------------------------
// CONSULTAR RESERVAS
// --------------------------------------------------

export async function getBookings(): Promise<Booking[]> {
  const response = await apiRequest<BookingsResponse>('/bookings')

  return response.bookings.map(normalizeBooking)
}

// --------------------------------------------------
// CREAR RESERVA
// --------------------------------------------------

export async function createBooking(
  bookingData: BookingInput,
): Promise<Booking> {
  const response = await apiRequest<BookingResponse>('/bookings', {
    method: 'POST',
    body: JSON.stringify({
      clientId: bookingData.clientId,
      serviceId: bookingData.serviceId,
      date: bookingData.date,
      time: bookingData.time,
      status: toApiStatus(bookingData.status),
    }),
  })

  return normalizeBooking(response.booking)
}

// --------------------------------------------------
// ACTUALIZAR RESERVA
// --------------------------------------------------

export async function updateBooking(
  id: string,
  bookingData: BookingInput,
): Promise<Booking> {
  const response = await apiRequest<BookingResponse>(
    `/bookings/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        clientId: bookingData.clientId,
        serviceId: bookingData.serviceId,
        date: bookingData.date,
        time: bookingData.time,
        status: toApiStatus(bookingData.status),
      }),
    },
  )

  return normalizeBooking(response.booking)
}

// --------------------------------------------------
// CANCELAR RESERVA
// --------------------------------------------------

export async function deleteBooking(id: string): Promise<void> {
  await apiRequest<BookingDeleteResponse>(
    `/bookings/${id}`,
    {
      method: 'DELETE',
    },
  )
}
