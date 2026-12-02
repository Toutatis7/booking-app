
/*
 * BOOKING SAAS - CLIENTS CONTROLLER
 *
 * Gestiona las operaciones de consulta, creación,
 * modificación y desactivación de clientes.
 */

// Importamos los tipos de Express.
import type { Request, Response } from 'express'

// Importamos nuestra conexión con PostgreSQL mediante Prisma.
import { prisma } from '../lib/prisma.js'

// Importamos los esquemas de validación.
import {
  createClientSchema,
  updateClientSchema,
} from '../schemas/clients.schema.js'

// --------------------------------------------------
// CONSULTAR TODOS LOS CLIENTES
// --------------------------------------------------

/**
 * Devuelve los clientes activos de la empresa actual.
 */
export async function getClients(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    // Recuperamos la empresa identificada por el middleware.
    const companyId = res.locals.companyId as string

    // Buscamos exclusivamente los clientes de esa empresa.
    const clients = await prisma.client.findMany({
      where: {
        companyId,
        isActive: true,
      },
      orderBy: {
        name: 'asc',
      },
    })

    res.status(200).json({
      status: 'ok',
      clients,
    })
  } catch (error) {
    console.error('Error al consultar los clientes:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudieron consultar los clientes',
    })
  }
}

// --------------------------------------------------
// CONSULTAR UN CLIENTE
// --------------------------------------------------

/**
 * Devuelve un cliente concreto de la empresa actual.
 */
export async function getClientById(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string
    // Recuperamos el identificador del cliente.
    const id = req.params.id

    // Comprobamos que el identificador sea una cadena válida.
    if (typeof id !== 'string') {
        res.status(400).json({
            status: 'error',
            message: 'El identificador del cliente no es válido',
        })
        return
    }

    // Buscamos por identificador y empresa.
    // Así evitamos acceder a clientes de otras empresas.
    const client = await prisma.client.findFirst({
      where: {
        id,
        companyId,
        isActive: true,
      },
    })

    if (!client) {
      res.status(404).json({
        status: 'error',
        message: 'Cliente no encontrado',
      })
      return
    }

    res.status(200).json({
      status: 'ok',
      client,
    })
  } catch (error) {
    console.error('Error al consultar el cliente:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo consultar el cliente',
    })
  }
}

// --------------------------------------------------
// CREAR UN CLIENTE
// --------------------------------------------------

/**
 * Crea un cliente asociado a la empresa actual.
 */
export async function createClient(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string

    // Validamos los datos recibidos.
    const validation = createClientSchema.safeParse(req.body)

    if (!validation.success) {
      res.status(400).json({
        status: 'error',
        message: 'Los datos del cliente no son válidos',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
      return
    }

    // Creamos el cliente utilizando exclusivamente
    // los datos validados y la empresa de la sesión.
    const client = await prisma.client.create({
      data: {
        ...validation.data,
        companyId,
      },
    })

    res.status(201).json({
      status: 'ok',
      message: 'Cliente creado correctamente',
      client,
    })
  } catch (error) {
    console.error('Error al crear el cliente:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo crear el cliente',
    })
  }
}

// --------------------------------------------------
// MODIFICAR UN CLIENTE
// --------------------------------------------------

/**
 * Modifica los datos de un cliente de la empresa actual.
 */
export async function updateClient(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string
    // Recuperamos el identificador del cliente.
    const id = req.params.id

    // Comprobamos que el identificador sea una cadena válida.
    if (typeof id !== 'string') {
        res.status(400).json({
            status: 'error',
            message: 'El identificador del cliente no es válido',
        })
        return
    }

    // Validamos los campos que queremos modificar.
    const validation = updateClientSchema.safeParse(req.body)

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

    // Comprobamos que el cliente pertenezca a la empresa.
    const existingClient = await prisma.client.findFirst({
      where: {
        id,
        companyId,
        isActive: true,
      },
    })

    if (!existingClient) {
      res.status(404).json({
        status: 'error',
        message: 'Cliente no encontrado',
      })
      return
    }

    // Actualizamos solamente los campos validados.
    const client = await prisma.client.update({
      where: {
        id: existingClient.id,
      },
      data: validation.data,
    })

    res.status(200).json({
      status: 'ok',
      message: 'Cliente actualizado correctamente',
      client,
    })
  } catch (error) {
    console.error('Error al actualizar el cliente:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo actualizar el cliente',
    })
  }
}

// --------------------------------------------------
// DESACTIVAR UN CLIENTE
// --------------------------------------------------

/**
 * Desactiva un cliente sin eliminarlo de PostgreSQL.
 */
export async function deleteClient(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string
    // Recuperamos el identificador del cliente.
    const id = req.params.id

    // Comprobamos que el identificador sea una cadena válida.
    if (typeof id !== 'string') {
        res.status(400).json({
            status: 'error',
            message: 'El identificador del cliente no es válido',
        })
        return
    }

    // Comprobamos que el cliente pertenece a la empresa.
    const existingClient = await prisma.client.findFirst({
      where: {
        id,
        companyId,
        isActive: true,
      },
    })

    if (!existingClient) {
      res.status(404).json({
        status: 'error',
        message: 'Cliente no encontrado',
      })
      return
    }

    // En lugar de borrar el registro, lo desactivamos.
    const client = await prisma.client.update({
      where: {
        id: existingClient.id,
      },
      data: {
        isActive: false,
      },
    })

    res.status(200).json({
      status: 'ok',
      message: 'Cliente desactivado correctamente',
      client,
    })
  } catch (error) {
    console.error('Error al desactivar el cliente:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo desactivar el cliente',
    })
  }
}
