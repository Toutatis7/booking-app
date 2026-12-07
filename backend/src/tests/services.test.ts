
import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'

import {
  createServiceSchema,
  updateServiceSchema,
} from '../schemas/services.schema.js'

// --------------------------------------------------
// PROTECCIÓN DE LAS RUTAS
// --------------------------------------------------

describe('Rutas de servicios', () => {

  it('debe rechazar la consulta de servicios sin autenticación', async () => {
    const response = await request(app)
      .get('/api/services')

    expect(response.status).toBe(401)
    expect(response.body.message).toBe('No has iniciado sesión')
  })

  it('debe rechazar la creación de servicios sin autenticación', async () => {
    const response = await request(app)
      .post('/api/services')
      .send({
        name: 'Consulta general',
        description: 'Consulta inicial',
        duration: 45,
        price: 60,
      })

    expect(response.status).toBe(401)
  })
})

// --------------------------------------------------
// VALIDACIÓN DE LOS DATOS DE SERVICIOS
// --------------------------------------------------

describe('Validación de servicios', () => {

  it('debe aceptar un servicio con datos correctos', () => {
    const result = createServiceSchema.safeParse({
      name: 'Consulta general',
      description: 'Consulta inicial',
      duration: 45,
      price: 60,
    })

    expect(result.success).toBe(true)

    // Comprobamos que isActive tenga el valor predeterminado true.
    if (result.success) {
      expect(result.data.isActive).toBe(true)
    }
  })

  it('debe rechazar un nombre demasiado corto', () => {
    const result = createServiceSchema.safeParse({
      name: 'A',
      description: 'Consulta inicial',
      duration: 45,
      price: 60,
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar una duración decimal', () => {
    const result = createServiceSchema.safeParse({
      name: 'Consulta general',
      description: 'Consulta inicial',
      duration: 45.5,
      price: 60,
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar una duración negativa', () => {
    const result = createServiceSchema.safeParse({
      name: 'Consulta general',
      description: 'Consulta inicial',
      duration: -30,
      price: 60,
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar un precio negativo', () => {
    const result = createServiceSchema.safeParse({
      name: 'Consulta general',
      description: 'Consulta inicial',
      duration: 45,
      price: -10,
    })

    expect(result.success).toBe(false)
  })

  it('debe aceptar un servicio gratuito', () => {
    const result = createServiceSchema.safeParse({
      name: 'Consulta gratuita',
      description: 'Primera consulta sin coste',
      duration: 30,
      price: 0,
    })

    expect(result.success).toBe(true)
  })

  it('debe rechazar propiedades no permitidas', () => {
    const result = createServiceSchema.safeParse({
      name: 'Consulta general',
      description: 'Consulta inicial',
      duration: 45,
      price: 60,
      companyId: 'otra-empresa',
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar una modificación sin campos', () => {
    const result = updateServiceSchema.safeParse({})

    expect(result.success).toBe(false)
  })

  it('debe aceptar una modificación parcial válida', () => {
    const result = updateServiceSchema.safeParse({
      price: 75,
    })

    expect(result.success).toBe(true)
  })
})
