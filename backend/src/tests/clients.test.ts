
import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'

// Importamos los esquemas de validación de clientes.
import {
  createClientSchema,
  updateClientSchema,
} from '../schemas/clients.schema.js'

// --------------------------------------------------
// PROTECCIÓN DE LAS RUTAS
// --------------------------------------------------

describe('Rutas de clientes', () => {

  it('debe rechazar la consulta de clientes sin autenticación', async () => {

    const response = await request(app)
      .get('/api/clients')

    expect(response.status).toBe(401)
    expect(response.body.message).toBe('No has iniciado sesión')
  })

  it('debe rechazar la creación de clientes sin autenticación', async () => {

    const response = await request(app)
      .post('/api/clients')
      .send({
        name: 'Cliente de prueba',
      })

    expect(response.status).toBe(401)
  })
})

// --------------------------------------------------
// VALIDACIÓN DE LOS DATOS DE CLIENTES
// --------------------------------------------------

describe('Validación de clientes', () => {

  it('debe aceptar un cliente con datos correctos', () => {

    const result = createClientSchema.safeParse({
      name: 'Carlos Ruiz',
      email: 'carlos@example.com',
      phone: '600123456',
      notes: 'Cliente habitual',
    })

    expect(result.success).toBe(true)
  })

  it('debe rechazar un cliente sin nombre válido', () => {

    const result = createClientSchema.safeParse({
      name: 'A',
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar un correo electrónico incorrecto', () => {

    const result = createClientSchema.safeParse({
      name: 'Carlos Ruiz',
      email: 'correo-invalido',
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar propiedades no permitidas', () => {

    const result = createClientSchema.safeParse({
      name: 'Carlos Ruiz',
      isAdmin: true,
    })

    expect(result.success).toBe(false)
  })

  it('debe rechazar una modificación sin campos', () => {

    const result = updateClientSchema.safeParse({})

    expect(result.success).toBe(false)
  })

  it('debe aceptar una modificación parcial válida', () => {

    const result = updateClientSchema.safeParse({
      phone: '611223344',
    })

    expect(result.success).toBe(true)
  })
})
