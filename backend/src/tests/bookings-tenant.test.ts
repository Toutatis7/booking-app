
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import request from 'supertest'
import jwt from 'jsonwebtoken'
import app from '../app.js'

// --------------------------------------------------
// SIMULACIÓN DE PRISMA
// --------------------------------------------------

// Creamos las funciones simuladas antes de cargar Prisma.
const {
  userFindUniqueMock,
  bookingFindManyMock,
  bookingFindFirstMock,
  bookingUpdateMock,
} = vi.hoisted(() => ({
  userFindUniqueMock: vi.fn(),
  bookingFindManyMock: vi.fn(),
  bookingFindFirstMock: vi.fn(),
  bookingUpdateMock: vi.fn(),
}))

// Sustituimos Prisma para no consultar PostgreSQL.
vi.mock('../lib/prisma.js', () => ({
  prisma: {
    user: {
      findUnique: userFindUniqueMock,
    },
    booking: {
      findMany: bookingFindManyMock,
      findFirst: bookingFindFirstMock,
      update: bookingUpdateMock,
    },
  },
}))

// --------------------------------------------------
// DATOS DE PRUEBA
// --------------------------------------------------

const JWT_SECRET_TEST = 'secreto-jwt-para-pruebas'

const userCompanyA = {
  id: 'usuario-A',
  role: 'OWNER',
  companyId: 'empresa-A',
  isActive: true,
  company: {
    isActive: true,
  },
}

// Esta reserva pertenece a otra empresa.
const bookingCompanyB = {
  id: 'reserva-B',
  companyId: 'empresa-B',
  clientId: 'cliente-B',
  serviceId: 'servicio-B',
  clientName: 'Cliente de empresa B',
  serviceName: 'Servicio de empresa B',
  date: new Date('2026-12-10T00:00:00.000Z'),
  time: '10:00',
  status: 'CONFIRMED',
  duration: 60,
  price: 50,
}

// Generamos una cookie JWT para el usuario de empresa A.
// Introducimos deliberadamente empresa B en el token
// para comprobar que el middleware no confía en ese dato.
function createAuthCookie(): string {
  const token = jwt.sign(
    {
      sub: 'usuario-A',
      companyId: 'empresa-B',
      role: 'OWNER',
    },
    JWT_SECRET_TEST,
    {
      expiresIn: '1h',
    },
  )

  return `booking_token=${token}`
}

// --------------------------------------------------
// PRUEBAS DE AISLAMIENTO ENTRE EMPRESAS
// --------------------------------------------------

describe('Aislamiento multiempresa de reservas', () => {

  beforeEach(() => {
    process.env.JWT_SECRET = JWT_SECRET_TEST

    vi.clearAllMocks()

    // PostgreSQL identifica al usuario como miembro
    // de empresa A, independientemente del JWT.
    userFindUniqueMock.mockResolvedValue(userCompanyA)

    bookingFindManyMock.mockResolvedValue([])

    // La reserva B solo se devuelve cuando la consulta
    // solicita expresamente su empresa real.
    bookingFindFirstMock.mockImplementation(
      async (args: {
        where: {
          id: string
          companyId: string
        }
      }) => {
        if (
          args.where.id === bookingCompanyB.id &&
          args.where.companyId === bookingCompanyB.companyId
        ) {
          return bookingCompanyB
        }

        return null
      },
    )
  })

  it('debe consultar únicamente las reservas de su empresa', async () => {
    const response = await request(app)
      .get('/api/bookings')
      .set('Cookie', createAuthCookie())

    expect(response.status).toBe(200)

    expect(userFindUniqueMock).toHaveBeenCalledOnce()

    expect(bookingFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          companyId: 'empresa-A',
        }),
      }),
    )
  })

  it('debe impedir consultar una reserva de otra empresa', async () => {
    const response = await request(app)
      .get('/api/bookings/reserva-B')
      .set('Cookie', createAuthCookie())

    expect(response.status).toBe(404)

    expect(bookingFindFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'reserva-B',
          companyId: 'empresa-A',
        },
      }),
    )
  })

  it('debe impedir modificar una reserva de otra empresa', async () => {
    const response = await request(app)
      .put('/api/bookings/reserva-B')
      .set('Cookie', createAuthCookie())
      .send({
        time: '11:30',
      })

    expect(response.status).toBe(404)

    expect(bookingFindFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'reserva-B',
          companyId: 'empresa-A',
        },
      }),
    )

    expect(bookingUpdateMock).not.toHaveBeenCalled()
  })

  it('debe impedir cancelar una reserva de otra empresa', async () => {
    const response = await request(app)
      .delete('/api/bookings/reserva-B')
      .set('Cookie', createAuthCookie())

    expect(response.status).toBe(404)

    expect(bookingFindFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'reserva-B',
          companyId: 'empresa-A',
        },
      }),
    )

    expect(bookingUpdateMock).not.toHaveBeenCalled()
  })
})
