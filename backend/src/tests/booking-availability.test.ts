
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

// Creamos una simulación de la consulta de Prisma.
const { findManyMock } = vi.hoisted(() => ({
  findManyMock: vi.fn(),
}))

// Sustituimos Prisma por nuestra simulación.
// Así no necesitamos consultar PostgreSQL.
vi.mock('../lib/prisma.js', () => ({
  prisma: {
    booking: {
      findMany: findManyMock,
    },
  },
}))

import { checkBookingAvailability } from '../utils/booking-availability.js'

// Datos comunes para las pruebas.
const baseBooking = {
  companyId: 'empresa-123',
  date: '2026-12-10',
  time: '10:00',
  duration: 60,
  status: 'CONFIRMED' as const,
}

describe('Disponibilidad de reservas', () => {

  // Antes de cada prueba simulamos que no existen reservas.
  beforeEach(() => {
    findManyMock.mockReset()
    findManyMock.mockResolvedValue([])
  })

  it('debe permitir una reserva cuando el horario está libre', async () => {
    const result = await checkBookingAvailability(baseBooking)

    expect(result).toBe('AVAILABLE')
    expect(findManyMock).toHaveBeenCalledOnce()
  })

  it('debe detectar un solapamiento con otra reserva', async () => {
    findManyMock.mockResolvedValue([
      {
        time: '10:00',
        duration: 60,
      },
    ])

    const result = await checkBookingAvailability({
      ...baseBooking,
      time: '10:30',
      duration: 30,
    })

    expect(result).toBe('CONFLICT')
  })

  it('debe permitir dos reservas consecutivas', async () => {
    findManyMock.mockResolvedValue([
      {
        time: '10:00',
        duration: 60,
      },
    ])

    const result = await checkBookingAvailability({
      ...baseBooking,
      time: '11:00',
      duration: 30,
    })

    expect(result).toBe('AVAILABLE')
  })

  it('debe ignorar las reservas canceladas al comprobar conflictos', async () => {
    // Prisma solo devuelve reservas que no estén canceladas.
    findManyMock.mockResolvedValue([])

    const result = await checkBookingAvailability({
      ...baseBooking,
      time: '10:30',
    })

    expect(result).toBe('AVAILABLE')

    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: {
            not: 'CANCELLED',
          },
        }),
      }),
    )
  })

  it('debe rechazar una reserva que termine después de medianoche', async () => {
    const result = await checkBookingAvailability({
      ...baseBooking,
      time: '23:30',
      duration: 60,
    })

    expect(result).toBe('OUT_OF_DAY')

    // No debe consultar PostgreSQL si ya sabemos que
    // la reserva supera el límite del día.
    expect(findManyMock).not.toHaveBeenCalled()
  })

  it('debe permitir una reserva cancelada sin consultar otras reservas', async () => {
    const result = await checkBookingAvailability({
      ...baseBooking,
      status: 'CANCELLED',
    })

    expect(result).toBe('AVAILABLE')
    expect(findManyMock).not.toHaveBeenCalled()
  })

  it('debe excluir la propia reserva cuando se está modificando', async () => {
    await checkBookingAvailability({
      ...baseBooking,
      excludeBookingId: 'reserva-123',
    })

    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: {
            not: 'reserva-123',
          },
        }),
      }),
    )
  })

  it('debe consultar las reservas de la empresa y fecha correctas', async () => {
    await checkBookingAvailability(baseBooking)

    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          companyId: 'empresa-123',
          date: new Date('2026-12-10T00:00:00.000Z'),
        }),
      }),
    )
  })
})
