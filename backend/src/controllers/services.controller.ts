
/*
 * BOOKING SAAS - SERVICES CONTROLLER
 *
 * Gestiona las operaciones de consulta, creación,
 * modificación y desactivación de servicios.
 */

// Importamos los tipos de Express.
import type { Request, Response } from 'express'

// Importamos nuestra conexión con PostgreSQL mediante Prisma.
import { prisma } from '../lib/prisma.js'

// Importamos los esquemas de validación.
import {
  createServiceSchema,
  updateServiceSchema,
} from '../schemas/services.schema.js'

// --------------------------------------------------
// CONSULTAR TODOS LOS SERVICIOS
// --------------------------------------------------

/**
 * Devuelve los servicios de la empresa actual,
 * tanto activos como inactivos.
 */
export async function getServices(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string

    // Buscamos exclusivamente los servicios de la empresa.
    const services = await prisma.service.findMany({
      where: {
        companyId,
      },
      orderBy: {
        name: 'asc',
      },
    })

    // Convertimos Decimal a number para el frontend.
    const normalizedServices = services.map((service) => ({
      ...service,
      price: Number(service.price),
    }))

    res.status(200).json({
      status: 'ok',
      services: normalizedServices,
    })
  } catch (error) {
    console.error('Error al consultar los servicios:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudieron consultar los servicios',
    })
  }
}

// --------------------------------------------------
// CONSULTAR UN SERVICIO
// --------------------------------------------------

/**
 * Devuelve un servicio concreto de la empresa actual.
 */
export async function getServiceById(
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
        message: 'El identificador del servicio no es válido',
      })
      return
    }

    // Buscamos el servicio por ID y empresa.
    const service = await prisma.service.findFirst({
      where: {
        id,
        companyId,
      },
    })

    if (!service) {
      res.status(404).json({
        status: 'error',
        message: 'Servicio no encontrado',
      })
      return
    }

    res.status(200).json({
      status: 'ok',
      service: {
        ...service,
        price: Number(service.price),
      },
    })
  } catch (error) {
    console.error('Error al consultar el servicio:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo consultar el servicio',
    })
  }
}

// --------------------------------------------------
// CREAR UN SERVICIO
// --------------------------------------------------

/**
 * Crea un servicio asociado a la empresa actual.
 */
export async function createService(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string

    // Validamos los datos recibidos.
    const validation = createServiceSchema.safeParse(req.body)

    if (!validation.success) {
      res.status(400).json({
        status: 'error',
        message: 'Los datos del servicio no son válidos',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
      return
    }

    // Creamos el servicio utilizando los datos validados.
    // La empresa procede de la sesión, nunca del cuerpo recibido.
    const service = await prisma.service.create({
      data: {
        ...validation.data,
        companyId,
      },
    })

    res.status(201).json({
      status: 'ok',
      message: 'Servicio creado correctamente',
      service: {
        ...service,
        price: Number(service.price),
      },
    })
  } catch (error) {
    console.error('Error al crear el servicio:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo crear el servicio',
    })
  }
}

// --------------------------------------------------
// ACTUALIZAR UN SERVICIO
// --------------------------------------------------

/**
 * Modifica los datos de un servicio de la empresa actual.
 */
export async function updateService(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string
    const id = req.params.id

    if (typeof id !== 'string') {
      res.status(400).json({
        status: 'error',
        message: 'El identificador del servicio no es válido',
      })
      return
    }

    // Validamos los campos que queremos modificar.
    const validation = updateServiceSchema.safeParse(req.body)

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

    // Comprobamos que el servicio pertenece a la empresa.
    // No filtramos por isActive porque también queremos
    // permitir reactivar servicios que estén inactivos.
    const existingService = await prisma.service.findFirst({
      where: {
        id,
        companyId,
      },
    })

    if (!existingService) {
      res.status(404).json({
        status: 'error',
        message: 'Servicio no encontrado',
      })
      return
    }

    // Actualizamos exclusivamente los campos validados.
    const service = await prisma.service.update({
      where: {
        id: existingService.id,
      },
      data: validation.data,
    })

    res.status(200).json({
      status: 'ok',
      message: 'Servicio actualizado correctamente',
      service: {
        ...service,
        price: Number(service.price),
      },
    })
  } catch (error) {
    console.error('Error al actualizar el servicio:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo actualizar el servicio',
    })
  }
}

// --------------------------------------------------
// DESACTIVAR UN SERVICIO
// --------------------------------------------------

/**
 * Desactiva un servicio sin eliminarlo de PostgreSQL.
 */
export async function deleteService(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const companyId = res.locals.companyId as string
    const id = req.params.id

    if (typeof id !== 'string') {
      res.status(400).json({
        status: 'error',
        message: 'El identificador del servicio no es válido',
      })
      return
    }

    // Comprobamos que el servicio pertenece a la empresa.
    const existingService = await prisma.service.findFirst({
      where: {
        id,
        companyId,
        isActive: true,
      },
    })

    if (!existingService) {
      res.status(404).json({
        status: 'error',
        message: 'Servicio no encontrado',
      })
      return
    }

    // Desactivamos el servicio sin borrar el registro.
    const service = await prisma.service.update({
      where: {
        id: existingService.id,
      },
      data: {
        isActive: false,
      },
    })

    res.status(200).json({
      status: 'ok',
      message: 'Servicio desactivado correctamente',
      service: {
        ...service,
        price: Number(service.price),
      },
    })
  } catch (error) {
    console.error('Error al desactivar el servicio:', error)

    res.status(500).json({
      status: 'error',
      message: 'No se pudo desactivar el servicio',
    })
  }
}
