
/*
 * BOOKING SAAS - AUTH SCHEMA
 *
 * Define las reglas de validación de los datos
 * que recibimos durante la autenticación.
 */

// Importamos Zod para validar los datos.
import { z } from 'zod'

// --------------------------------------------------
// ESQUEMA DE INICIO DE SESIÓN
// --------------------------------------------------

// Definimos qué datos debe enviar el usuario
// cuando intenta iniciar sesión.
export const loginSchema = z.object({

  // El correo es obligatorio y debe tener formato válido.
  email: z
    .string()
    .trim()
    .email('El correo electrónico no tiene un formato válido')
    .max(254, 'El correo electrónico es demasiado largo'),

  // La contraseña es obligatoria.
  // No la transformamos ni modificamos.
  password: z
    .string()
    .min(1, 'La contraseña es obligatoria')
    .max(128, 'La contraseña es demasiado larga'),

})

// --------------------------------------------------
// TIPO TYPESCRIPT
// --------------------------------------------------

// Obtenemos automáticamente el tipo de datos
// a partir de las reglas definidas en loginSchema.
export type LoginInput = z.infer<typeof loginSchema>
