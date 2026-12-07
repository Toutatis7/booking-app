// Importamos la función que realiza las peticiones HTTP.
import { apiRequest } from './api'

// Importamos los tipos de servicios.
import type { Service, ServiceStatus } from '../types/service'

// Estructura que devuelve la API de PostgreSQL.
type ApiService = {
  id: string
  name: string
  description: string
  duration: number
  price: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// Respuesta de la API al solicitar varios servicios.
type ServicesResponse = {
  status: string
  services: ApiService[]
}

// Respuesta de la API al solicitar un servicio.
type ServiceResponse = {
  status: string
  message: string
  service: ApiService
}

// Datos necesarios para crear un servicio.
export type ServiceInput = {
  name: string
  description: string
  duration: number
  price: number

  // Estado inicial del servicio.
  isActive?: boolean
}

// Datos permitidos para actualizar un servicio.
export type ServiceUpdateInput = Partial<ServiceInput>

// Convierte el formato de PostgreSQL al formato de React.
function normalizeService(service: ApiService): Service {
  return {
    id: service.id,
    name: service.name,
    description: service.description,
    duration: service.duration,
    price: Number(service.price),
    status: (service.isActive ? 'Activo' : 'Inactivo') as ServiceStatus,
  }
}

// Recupera todos los servicios de la empresa autenticada.
export async function getServices(): Promise<Service[]> {
  const response = await apiRequest<ServicesResponse>('/services')

  return response.services.map(normalizeService)
}

// Crea un servicio nuevo en PostgreSQL.
export async function createService(
  serviceData: ServiceInput,
): Promise<Service> {
  const response = await apiRequest<ServiceResponse>('/services', {
    method: 'POST',
    body: JSON.stringify(serviceData),
  })

  return normalizeService(response.service)
}

// Actualiza un servicio existente.
export async function updateService(
  id: string,
  serviceData: ServiceUpdateInput,
): Promise<Service> {
  const response = await apiRequest<ServiceResponse>(`/services/${id}`, {
    method: 'PUT',
    body: JSON.stringify(serviceData),
  })

  return normalizeService(response.service)
}

// Desactiva un servicio en PostgreSQL.
export async function deleteService(id: string): Promise<void> {
  await apiRequest(`/services/${id}`, {
    method: 'DELETE',
  })
}
