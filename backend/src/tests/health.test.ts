
// Importamos las herramientas de Vitest.
import { describe, it, expect } from 'vitest'

// Importamos Supertest para realizar peticiones HTTP.
import request from 'supertest'

// Importamos nuestra aplicación Express.
import app from '../app.js'

// Agrupamos las pruebas relacionadas con la ruta de salud.
describe('GET /api/health', () => {

  // Comprobamos que la API responde correctamente.
  it('debe devolver HTTP 200 y el estado ok', async () => {

    // Realizamos una petición GET a nuestra aplicación.
    const response = await request(app).get('/api/health')

    // Comprobamos que el código HTTP sea 200.
    expect(response.status).toBe(200)

    // Comprobamos el contenido de la respuesta.
    expect(response.body).toEqual({
      status: 'ok',
      message: 'Booking API funcionando',
    })
  })

  // Comprobamos que una ruta inexistente devuelve HTTP 404.
  it('debe devolver HTTP 404 cuando la ruta no existe', async () => {

    // Solicitamos una ruta que nuestra API no tiene definida.
    const response = await request(app).get('/api/ruta-inexistente')

    // Comprobamos que Express responde con código 404.
    expect(response.status).toBe(404)
  })

})
