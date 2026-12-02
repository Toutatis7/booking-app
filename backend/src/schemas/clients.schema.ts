
/*
 * BOOKING SAAS - CLIENTS SCHEMA
 *
 * Define las reglas de validación de los datos
 * que recibimos cuando trabajamos con clientes.
 */

// Importamos Zod para validar los datos.
import { z } from 'zod'

// --------------------------------------------------
// VALIDACIÓN PARA CREAR CLIENTES
// --------------------------------------------------

export const createClientSchema = z.object({

  // El nombre es obligatorio.
  name: z.string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'El nombre no puede superar los 120 caracteres'),

  // El correo electrónico es opcional.
  email: z.string()
    .trim()
    .email('El correo electrónico no es válido')
    .max(254, 'El correo electrónico es demasiado largo')
    .optional(),

  // El teléfono también es opcional.
  phone: z.string()
    .trim()
    .max(30, 'El teléfono no puede superar los 30 caracteres')
    .optional(),

  // Las observaciones son opcionales.
  notes: z.string()
    .trim()
    .max(1000, 'Las observaciones no pueden superar los 1000 caracteres')
    .optional(),

}).strict()

// --------------------------------------------------
// VALIDACIÓN PARA MODIFICAR CLIENTES
// --------------------------------------------------

// Para modificar un cliente permitimos enviar
// solamente los campos que queremos actualizar.
export const updateClientSchema = createClientSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'Debes proporcionar al menos un campo para modificar',
  )

// --------------------------------------------------
// TIPOS TYPESCRIPT
// --------------------------------------------------

// Creamos los tipos a partir de los esquemas Zod.
export type CreateClientInput = z.infer<typeof createClientSchema>

export type UpdateClientInput = z.infer<typeof updateClientSchema>
