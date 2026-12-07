
/*
 * BOOKING SAAS - SERVICES SCHEMA
 *
 * Define las reglas de validación de los datos
 * que recibimos cuando trabajamos con servicios.
 */

// Importamos Zod para validar los datos.
import { z } from 'zod'

// --------------------------------------------------
// VALIDACIÓN PARA CREAR SERVICIOS
// --------------------------------------------------

export const createServiceSchema = z.object({

  // El nombre del servicio es obligatorio.
  name: z.string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'El nombre no puede superar los 120 caracteres'),

  // La descripción es obligatoria.
  description: z.string()
    .trim()
    .max(1000, 'La descripción no puede superar los 1000 caracteres'),

  // La duración debe ser un número entero positivo.
  duration: z.number()
    .int('La duración debe expresarse en minutos enteros')
    .positive('La duración debe ser mayor que cero'),

  // El precio no puede ser negativo.
  price: z.number()
    .finite('El precio debe ser un número válido')
    .min(0, 'El precio no puede ser negativo'),

  // Indica si el servicio estará disponible.
  // Si no se especifica, estará activo por defecto.
  isActive: z.boolean().default(true),

}).strict()

// --------------------------------------------------
// VALIDACIÓN PARA MODIFICAR SERVICIOS
// --------------------------------------------------

// Permitimos modificar uno o varios campos,
// pero exigimos que se envíe al menos uno.
export const updateServiceSchema = createServiceSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'Debes proporcionar al menos un campo para modificar',
  )

// --------------------------------------------------
// TIPOS TYPESCRIPT
// --------------------------------------------------

// Generamos los tipos a partir de los esquemas Zod.
export type CreateServiceInput = z.infer<typeof createServiceSchema>

export type UpdateServiceInput = z.infer<typeof updateServiceSchema>
