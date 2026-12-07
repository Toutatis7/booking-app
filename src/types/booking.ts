// Estados posibles de una reserva en la interfaz.
export type BookingStatus =
  | 'Confirmada'
  | 'Pendiente'
  | 'Cancelada'

// Estructura de una reserva en el frontend.
export type Booking = {
  // Identificador único generado por PostgreSQL.
  id: string

  // Identificador del cliente registrado.
  clientId: string

  // Nombre del cliente.

  client: string

  // Identificador del servicio contratado.
  serviceId: string

  // Nombre del servicio.
  service: string
  // Fecha de la reserva en formato YYYY-MM-DD.
  date: string

  // Hora de la reserva en formato HH:mm.
  time: string

  // Estado actual de la reserva.
  status: BookingStatus
}
