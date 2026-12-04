
/*
 * BOOKING SAAS - CLIENT SERVICE
 *
 * Centraliza las operaciones de clientes
 * y las comunica con nuestra API Express.
 */

import { apiRequest } from './api'

import type { Client, ClientInput } from '../types/client'

// Estructura de un cliente tal como lo devuelve Prisma.
type ApiClient = {
  id: string
  name: string
  email: string | null
  phone: string | null
  createdAt: string
}

// Estructura de la respuesta al consultar todos los clientes.
type ClientsResponse = {
  status: string
  clients: ApiClient[]
}

// Estructura de la respuesta de una operación individual.
type ClientResponse = {
  status: string
  message: string
  client: ApiClient
}

// Adaptamos los datos del backend al modelo del frontend.
function normalizeClient(client: ApiClient): Client {
  return {
    id: client.id,
    name: client.name,
    email: client.email ?? '',
    phone: client.phone ?? '',
    createdAt: client.createdAt,
  }
}

// --------------------------------------------------
// CONSULTAR CLIENTES
// --------------------------------------------------

export async function getClients(): Promise<Client[]> {
  const response = await apiRequest<ClientsResponse>('/clients')

  return response.clients.map(normalizeClient)
}

// --------------------------------------------------
// CREAR CLIENTE
// --------------------------------------------------

export async function createClient(
  clientData: ClientInput,
): Promise<Client> {
  const response = await apiRequest<ClientResponse>('/clients', {
    method: 'POST',
    body: JSON.stringify(clientData),
  })

  return normalizeClient(response.client)
}

// --------------------------------------------------
// ACTUALIZAR CLIENTE
// --------------------------------------------------

export async function updateClient(
  id: string,
  clientData: ClientInput,
): Promise<Client> {
  const response = await apiRequest<ClientResponse>(
    `/clients/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(clientData),
    },
  )

  return normalizeClient(response.client)
}

// --------------------------------------------------
// ELIMINAR CLIENTE
// --------------------------------------------------

export async function deleteClient(id: string): Promise<Client> {
  const response = await apiRequest<ClientResponse>(
    `/clients/${id}`,
    {
      method: 'DELETE',
    },
  )

  return normalizeClient(response.client)
}
