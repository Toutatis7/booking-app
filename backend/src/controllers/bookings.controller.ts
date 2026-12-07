
/*
 * BOOKING SAAS - BOOKINGS CONTROLLER
 *
 * Gestiona las operaciones de consulta, creación,
 * modificación y cancelación de reservas.
 */

// Importamos los tipos de Express.
import type { Request, Response } from 'express'

// Importamos nuestra conexión con PostgreSQL mediante Prisma.
import { prisma } from '../lib/prisma.js'

// Importamos la comprobacion de disponibilidad.
import { checkBookingAvailability } from '../utils/booking-availability.js'

// Importamos los esquemas de validación.
import {
  createBookingSchema,
  updateBookingSchema,
} from '../schemas/bookings.schema.js'

// --------------------------------------------------
// CONSULTAR TODAS LAS RESERVAS
// --------------------------------------------------

/**
 * Devuelve las reservas de la empresa actual.
 */
export async function getBookings(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string

    // Buscamos exclusivamente las reservas de la empresa.
    const bookings = await prisma.booking.findMany({
      where: {
        companyId,
      },
      orderBy: [
        {
          date: 'asc',
        },
        {
          time: 'asc',
        },
      ],
    })

    // Normalizamos los datos para enviarlos al frontend.
    const normalizedBookings = bookings.map((booking) => ({
      ...booking,

      // Enviamos la fecha como YYYY-MM-DD.
      date: booking.date.toISOString().slice(0, 10),

      // Convertimos Decimal a number.
      price: Number(booking.price),
    }))

    res.status(200).json({
      status: 'ok',
      bookings: normalizedBookings,
    })
  } catch (error) {
    console.error('Error al consultar las reservas:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudieron consultar las reservas',
    })
  }
}

// --------------------------------------------------
// CONSULTAR UNA RESERVA
// --------------------------------------------------

/**
 * Devuelve una reserva concreta de la empresa actual.
 */
export async function getBookingById(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string
    const id = req.params.id

    // Comprobamos que el identificador sea válido.
    if (typeof id !== 'string') {
      res.status(400).json({
        status: 'error',
        message: 'El identificador de la reserva no es válido',
      })
      return
    }

    // Buscamos la reserva por ID y empresa.
    const booking = await prisma.booking.findFirst({
      where: {
        id,
        companyId,
      },
    })

    if (!booking) {
      res.status(404).json({
        status: 'error',
        message: 'Reserva no encontrada',
      })
      return
    }

    res.status(200).json({
      status: 'ok',
      booking: {
        ...booking,
        date: booking.date.toISOString().slice(0, 10),
        price: Number(booking.price),
      },
    })
  } catch (error) {
    console.error('Error al consultar la reserva:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo consultar la reserva',
    })
  }
}


// --------------------------------------------------
// CREAR UNA RESERVA
// --------------------------------------------------

/**
 * Crea una reserva asociada a un cliente,
 * un servicio y la empresa actual.
 */
export async function createBooking(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string

    // Validamos los datos recibidos.
    const validation = createBookingSchema.safeParse(req.body)

    if (!validation.success) {
      res.status(400).json({
        status: 'error',
        message: 'Los datos de la reserva no son válidos',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
      return
    }

    // Buscamos el cliente y el servicio simultáneamente.
    // Ambos deben pertenecer a la empresa y estar activos.
    const [client, service] = await Promise.all([
      prisma.client.findFirst({
        where: {
          id: validation.data.clientId,
          companyId,
          isActive: true,
        },
      }),

      prisma.service.findFirst({
        where: {
          id: validation.data.serviceId,
          companyId,
          isActive: true,
        },
      }),
    ])

    // Comprobamos que el cliente exista y esté activo.
    if (!client) {
      res.status(404).json({
        status: 'error',
        message: 'Cliente no encontrado o inactivo',
      })
      return
    }

    // Comprobamos que el servicio exista y esté activo.
    if (!service) {
      res.status(404).json({
        status: 'error',
        message: 'Servicio no encontrado o inactivo',
      })
      return
    }

    // Comprobamos que el horario esté disponible.
    const availability = await checkBookingAvailability({
      companyId,
      date: validation.data.date,
      time: validation.data.time,
      duration: service.duration,
      status: validation.data.status,
    })

    // No permitimos reservas que terminen después de medianoche.
    if (availability === 'OUT_OF_DAY') {
      res.status(400).json({
        status: 'error',
        message: 'La reserva no puede terminar después de medianoche',
      })
      return
    }

    // No permitimos reservas que se solapen con otras.
    if (availability === 'CONFLICT') {
      res.status(409).json({
        status: 'error',
        message: 'Ya existe una reserva para esa fecha y hora',
      })
      return
    }

    // Creamos la reserva utilizando los datos verificados.
    // Los datos del servicio se guardan como una copia histórica.
    const booking = await prisma.booking.create({
      data: {
        clientId: client.id,
        serviceId: service.id,

        // Guardamos los nombres actuales.
        clientName: client.name,
        serviceName: service.name,

        // Convertimos la fecha a DateTime en UTC.
        date: new Date(`${validation.data.date}T00:00:00.000Z`),

        // Guardamos la hora por separado.
        time: validation.data.time,

        // El estado procede del esquema validado.
        status: validation.data.status,

        // Copiamos la duración y el precio del servicio.
        duration: service.duration,
        price: service.price,

        // La empresa procede de la sesión autenticada.
        companyId,
      },
    })

    res.status(201).json({
      status: 'ok',
      message: 'Reserva creada correctamente',
      booking: {
        ...booking,
        date: booking.date.toISOString().slice(0, 10),
        price: Number(booking.price),
      },
    })
  } catch (error) {
    console.error('Error al crear la reserva:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo crear la reserva',
    })
  }
}


 // --------------------------------------------------
 // ACTUALIZAR UNA RESERVA
 // --------------------------------------------------

/**
 * Modifica los datos de una reserva de la empresa actual.
 */
export async function updateBooking(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string
    const id = req.params.id

    // Comprobamos que el identificador sea válido.
    if (typeof id !== 'string') {
      res.status(400).json({
        status: 'error',
        message: 'El identificador de la reserva no es válido',
      })
      return
    }

    // Validamos los campos que queremos modificar.
    const validation = updateBookingSchema.safeParse(req.body)

    if (!validation.success) {
      res.status(400).json({
        status: 'error',
        message: 'Los datos enviados no son válidos',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
      return
    }

    // Buscamos la reserva dentro de la empresa actual.
    const existingBooking = await prisma.booking.findFirst({
      where: {
        id,
        companyId,
      },
    })

    if (!existingBooking) {
      res.status(404).json({
        status: 'error',
        message: 'Reserva no encontrada',
      })
      return
    }

    // Preparamos los datos que vamos a modificar.
    const updateData: {
      clientId?: string
      serviceId?: string
      clientName?: string
      serviceName?: string
      date?: Date
      time?: string
      status?: 'CONFIRMED' | 'PENDING' | 'CANCELLED'
      duration?: number
      price?: number
    } = {}

    // Si se proporciona un nuevo cliente, lo comprobamos.
    if (validation.data.clientId !== undefined) {
      const client = await prisma.client.findFirst({
        where: {
          id: validation.data.clientId,
          companyId,
          isActive: true,
        },
      })

      if (!client) {
        res.status(404).json({
          status: 'error',
          message: 'Cliente no encontrado o inactivo',
        })
        return
      }

      updateData.clientId = client.id
      updateData.clientName = client.name
    }

    // Si se proporciona un nuevo servicio, lo comprobamos.
    if (validation.data.serviceId !== undefined) {
      const service = await prisma.service.findFirst({
        where: {
          id: validation.data.serviceId,
          companyId,
          isActive: true,
        },
      })

      if (!service) {
        res.status(404).json({
          status: 'error',
          message: 'Servicio no encontrado o inactivo',
        })
        return
      }

      // Actualizamos también los datos históricos del servicio.
      updateData.serviceId = service.id
      updateData.serviceName = service.name
      updateData.duration = service.duration
      updateData.price = Number(service.price)
    }

    // Actualizamos la fecha si se ha enviado.
    if (validation.data.date !== undefined) {
      updateData.date = new Date(
        `${validation.data.date}T00:00:00.000Z`,
      )
    }

    // Actualizamos la hora si se ha enviado.
    if (validation.data.time !== undefined) {
      updateData.time = validation.data.time
    }

    // Actualizamos el estado si se ha enviado.
    if (validation.data.status !== undefined) {
      updateData.status = validation.data.status
    }

    // Obtenemos los valores finales de la reserva.
    // Si un campo no se modifica, conservamos su valor actual.
    const bookingDate = updateData.date ?? existingBooking.date
    const bookingTime = updateData.time ?? existingBooking.time
    const bookingDuration = updateData.duration ?? existingBooking.duration
    const bookingStatus = updateData.status ?? existingBooking.status

    // Comprobamos la disponibilidad del horario resultante.
    const availability = await checkBookingAvailability({
      companyId,
      date: bookingDate.toISOString().slice(0, 10),
      time: bookingTime,
      duration: bookingDuration,
      status: bookingStatus,
      excludeBookingId: existingBooking.id,
    })

    // Rechazamos las reservas que terminan después de medianoche.
    if (availability === 'OUT_OF_DAY') {
      res.status(400).json({
        status: 'error',
        message: 'La reserva no puede terminar después de medianoche',
      })
      return
    }

    // Rechazamos las reservas que se solapan con otra existente.
    if (availability === 'CONFLICT') {
      res.status(409).json({
        status: 'error',
        message: 'Ya existe una reserva para esa fecha y hora',
      })
      return
    }


    // Guardamos los cambios en PostgreSQL.
    const booking = await prisma.booking.update({
      where: {
        id: existingBooking.id,
      },
      data: updateData,
    })

    res.status(200).json({
      status: 'ok',
      message: 'Reserva actualizada correctamente',
      booking: {
        ...booking,
        date: booking.date.toISOString().slice(0, 10),
        price: Number(booking.price),
      },
    })
  } catch (error) {
    console.error('Error al actualizar la reserva:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo actualizar la reserva',
    })
  }
}


 // --------------------------------------------------
 // CANCELAR UNA RESERVA
 // --------------------------------------------------

/**
 * Cancela una reserva sin eliminarla de PostgreSQL.
 */
export async function deleteBooking(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string
    const id = req.params.id

    // Comprobamos que el identificador sea válido.
    if (typeof id !== 'string') {
      res.status(400).json({
        status: 'error',
        message: 'El identificador de la reserva no es válido',
      })
      return
    }

    // Buscamos la reserva dentro de la empresa actual.
    const existingBooking = await prisma.booking.findFirst({
      where: {
        id,
        companyId,
      },
    })

    if (!existingBooking) {
      res.status(404).json({
        status: 'error',
        message: 'Reserva no encontrada',
      })
      return
    }

    // Cambiamos el estado sin eliminar el registro.
    const booking = await prisma.booking.update({
      where: {
        id: existingBooking.id,
      },
      data: {
        status: 'CANCELLED',
      },
    })

    res.status(200).json({
      status: 'ok',
      message: 'Reserva cancelada correctamente',
      booking: {
        ...booking,
        date: booking.date.toISOString().slice(0, 10),
        price: Number(booking.price),
      },
    })
  } catch (error) {
    console.error('Error al cancelar la reserva:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo cancelar la reserva',
    })
  }
}