
import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'

import {
  createBookingSchema,
  updateBookingSchema,
} from '../schemas/bookings.schema.js'


// --------------------------------------------------
// PROTECCIÓN DE LAS RUTAS DE RESERVAS
// --------------------------------------------------

describe('Rutas de reservas', () => {

  it('debe rechazar la consulta de reservas sin autenticación', async () => {
    const response = await request(app)
      .get('/api/bookings')

    expect(response.status).toBe(401)
    expect(response.body.message).toBe('No has iniciado sesión')
  })

  it('debe rechazar la consulta de una reserva sin autenticación', async () => {
    const response = await request(app)
      .get('/api/bookings/reserva-test')

    expect(response.status).toBe(401)
  })

  it('debe rechazar la creación de reservas sin autenticación', async () => {
    const response = await request(app)
      .post('/api/bookings')
      .send({
        clientId: 'cliente-test',
        serviceId: 'servicio-test',
        date: '2026-12-10',
        time: '10:30',
      })

    expect(response.status).toBe(401)
  })

  it('debe rechazar la modificación de reservas sin autenticación', async () => {
    const response = await request(app)
      .put('/api/bookings/reserva-test')
      .send({
        time: '11:30',
      })

    expect(response.status).toBe(401)
  })

  it('debe rechazar la cancelación de reservas sin autenticación', async () => {
    const response = await request(app)
      .delete('/api/bookings/reserva-test')

    expect(response.status).toBe(401)
  })
})


// --------------------------------------------------
// VALIDACIÓN PARA CREAR RESERVAS
// --------------------------------------------------

describe('Validación de creación de reservas', () => {

  it('debe aceptar una reserva con datos correctos', () => {
    const result = createBookingSchema.safeParse({
      clientId: 'cliente-123',
      serviceId: 'servicio-123',
      date: '2026-12-10',
      time: '10:30',
    })

    expect(result.success).toBe(true)

    if (result.success) {
      expect(result.data.status).toBe('PENDING')
    }
  })

  it('debe rechazar una reserva sin cliente', () => {
    const result = createBookingSchema.safeParse({
      serviceId: 'servicio-123',
      date: '2026-12-10',
      time: '10:30',
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar una reserva sin servicio', () => {
    const result = createBookingSchema.safeParse({
      clientId: 'cliente-123',
      date: '2026-12-10',
      time: '10:30',
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar una fecha inexistente', () => {
    const result = createBookingSchema.safeParse({
      clientId: 'cliente-123',
      serviceId: 'servicio-123',
      date: '2026-02-30',
      time: '10:30',
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar una hora incorrecta', () => {
    const result = createBookingSchema.safeParse({
      clientId: 'cliente-123',
      serviceId: 'servicio-123',
      date: '2026-12-10',
      time: '25:30',
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar propiedades no permitidas', () => {
    const result = createBookingSchema.safeParse({
      clientId: 'cliente-123',
      serviceId: 'servicio-123',
      date: '2026-12-10',
      time: '10:30',
      companyId: 'otra-empresa',
    })

    expect(result.success).toBe(false)
  })
})

// --------------------------------------------------
// VALIDACIÓN PARA MODIFICAR RESERVAS
// --------------------------------------------------

describe('Validación de modificación de reservas', () => {

  it('debe rechazar una modificación sin campos', () => {
    const result = updateBookingSchema.safeParse({})

    expect(result.success).toBe(false)
  })

  it('debe aceptar una modificación parcial de hora', () => {
    const result = updateBookingSchema.safeParse({
      time: '11:30',
    })

    expect(result.success).toBe(true)
  })

  it('debe aceptar una modificación del estado', () => {
    const result = updateBookingSchema.safeParse({
      status: 'CONFIRMED',
    })

    expect(result.success).toBe(true)
  })

  it('debe rechazar una hora incorrecta al modificar', () => {
    const result = updateBookingSchema.safeParse({
      time: '28:00',
    })

    expect(result.success).toBe(false)
  })
})