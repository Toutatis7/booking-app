
import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'

// Agrupamos las pruebas de autenticación.
describe('Autenticación', () => {

  // ------------------------------------------------
  // CONSULTAR SESIÓN
  // ------------------------------------------------

  it('debe rechazar el acceso a /me sin autenticación', async () => {

    // Realizamos una petición sin enviar ninguna cookie.
    const response = await request(app).get('/api/auth/me')

    // Comprobamos que el acceso sea rechazado.
    expect(response.status).toBe(401)

    // Comprobamos el mensaje devuelto por el backend.
    expect(response.body.message).toBe('No has iniciado sesión')
  })

  // ------------------------------------------------
  // VALIDAR LOGIN
  // ------------------------------------------------

  it('debe rechazar un login con datos inválidos', async () => {

    // Enviamos un correo incorrecto y sin contraseña.
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'correo-invalido',
        password: '',
      })

    // Comprobamos que la validación devuelva HTTP 400.
    expect(response.status).toBe(400)

    // Comprobamos que el backend indique un error.
    expect(response.body.status).toBe('error')

    // Verificamos que no se haya generado una cookie.
    expect(response.headers['set-cookie']).toBeUndefined()
  })

  // ------------------------------------------------
  // CERRAR SESIÓN
  // ------------------------------------------------

  it('debe cerrar la sesión correctamente', async () => {

    // Solicitamos el cierre de sesión.
    const response = await request(app)
      .post('/api/auth/logout')

    // Comprobamos que la operación sea correcta.
    expect(response.status).toBe(200)

    // Comprobamos el mensaje de confirmación.
    expect(response.body.message).toBe('Sesión cerrada correctamente')

    // Comprobamos que se haya enviado una instrucción
    // para eliminar la cookie de autenticación.
    expect(response.headers['set-cookie']).toBeDefined()
  })
})
