
import { useEffect, useState } from 'react'

// Iconos utilizados en la página.
import { Search, Plus, Users, Pencil, Trash2 } from 'lucide-react'

// Tipos de datos de nuestros clientes.
import type { Client, ClientInput } from '../types/client'

// Tipo de datos de las reservas.
import type { Booking } from '../types/booking'

// Recuperamos las reservas que todavía están almacenadas localmente.
import { getStoredBookings } from '../services/bookingStorage'

// Formulario de clientes.
import ClientForm from '../components/clients/ClientForm'

// Funciones para comunicarnos con la API de clientes.
import {
  getClients,
  createClient,
  updateClient,
  deleteClient,
} from '../services/client.service'


function Clientes() {
  // --------------------------------------------------
  // ESTADO DE LOS CLIENTES
  // --------------------------------------------------

  // Al principio no tenemos clientes cargados.
  const [clients, setClients] = useState<Client[]>([])

  // Controla si estamos esperando la respuesta del servidor.
  const [isLoading, setIsLoading] = useState(true)

  // Guarda posibles errores de comunicación con la API.
  const [error, setError] = useState('')

  // --------------------------------------------------
  // CARGAR CLIENTES DESDE EL BACKEND
  // --------------------------------------------------

  useEffect(() => {

    // Evita actualizar el estado si el componente desaparece.
    let isMounted = true

    // Función asíncrona que consulta nuestra API.
    async function loadClients() {
      try {

        // Solicitamos los clientes al backend.
        const data = await getClients()

        // Actualizamos el estado si el componente sigue activo.
        if (isMounted) {
          setClients(data)
        }

      } catch (error) {

        // Mostramos el mensaje si se produce un error.
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : 'No se pudieron cargar los clientes'
          )
        }

      } finally {

        // Finalizamos el indicador de carga.
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    // Ejecutamos la consulta.
    void loadClients()

    // Limpieza cuando el componente se desmonta.
    return () => {
      isMounted = false
    }

  }, [])
  // Controla la visibilidad del formulario.
  const [isFormOpen, setIsFormOpen] = useState(false)

  // Guardamos el cliente que estamos editando.
  // null significa que no hay ningun cliente seleccionado.
  const [editingClient, setEditingClient] = useState<Client | null>(null)

  // Cliente cuyo historial de reservas estamos consultando.
  // null significa que no hay ningún historial abierto.
  const [historyClient, setHistoryClient] = useState<Client | null>(null)

  // Reservas pertenecientes al cliente seleccionado.
  const [historyBookings, setHistoryBookings] = useState<Booking[]>([])

  // Estado del buscador.
  const [searchTerm, setSearchTerm] = useState('')

  // Registra un nuevo cliente en la base de datos.
  async function handleSaveClient(clientData: ClientInput) {
    try {
      // Limpiamos cualquier error anterior.
      setError('')

      // Enviamos los datos del nuevo cliente al backend.
      const newClient = await createClient(clientData)

      // Incorporamos el cliente recibido al listado de React.
      setClients((currentClients) => [
        ...currentClients,
        newClient,
      ])

      // Cerramos el formulario.
      setIsFormOpen(false)

    } catch (error) {
      // Mostramos cualquier error devuelto por la API.
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo crear el cliente'
      )
    }
  }

  // Actualiza los datos de un cliente existente.
  async function handleUpdateClient(updatedData: ClientInput) {

    // Comprobamos que existe un cliente seleccionado.
    if (!editingClient) {
      return
    }

    try {
      // Limpiamos cualquier error anterior.
      setError('')

      // Enviamos los cambios al backend.
      const updatedClient = await updateClient(
        editingClient.id,
        updatedData,
      )

      // Sustituimos el cliente antiguo por el actualizado.
      setClients((currentClients) =>
        currentClients.map((client) =>
          client.id === updatedClient.id
            ? updatedClient
            : client
        )
      )

      // Cerramos el formulario.
      setIsFormOpen(false)

      // Limpiamos el cliente seleccionado.
      setEditingClient(null)

    } catch (error) {
      // Mostramos cualquier error devuelto por la API.
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo actualizar el cliente'
      )
    }
  }

  // Prepara el formulario para editar el cliente seleccionado.
  function handleEditClient(client: Client) {
    // Guardamos el cliente completo que queremos modificar.
    setEditingClient(client)

    // Mostramos el formulario.
    setIsFormOpen(true)
  }

  // Recupera el historial de reservas de un cliente.
  function handleViewHistory(client: Client) {

    // Recuperamos las reservas almacenadas en el navegador.
    const storedBookings = getStoredBookings()

    // Si todavía no existen reservas, utilizamos un array vacío.
    const bookings: Booking[] = storedBookings ?? []

    // Filtramos las reservas utilizando el identificador del cliente.
    const clientHistory = bookings.filter((booking) => {
      return String(booking.clientId) === client.id
    })

    // Guardamos el cliente cuyo historial queremos consultar.
    setHistoryClient(client)

    // Guardamos las reservas encontradas.
    setHistoryBookings(clientHistory)
  }

  // Cierra el historial y limpia los datos temporales.
  function handleCloseHistory() {

    // Indicamos que ya no hay ningún cliente seleccionado.
    setHistoryClient(null)

    // Vaciamos el listado de reservas mostrado.
    setHistoryBookings([])
  }
  // Elimina un cliente utilizando su identificador.
  // Desactiva un cliente utilizando su identificador.
  async function handleDeleteClient(id: string) {

    // Buscamos el cliente que coincide con el identificador recibido.
    const clientToDelete = clients.find((client) => client.id === id)

    // Si no encontramos el cliente, no continuamos.
    if (!clientToDelete) {
      return
    }

    // Recuperamos las reservas antiguas almacenadas localmente.
    const storedBookings = getStoredBookings()

    // Si no hay reservas, utilizamos un array vacío.
    const bookings: Booking[] = storedBookings ?? []

    // Buscamos las reservas asociadas mediante el identificador.
    const clientBookings = bookings.filter((booking) => {
      return String(booking.clientId) === id
    })

    // Comprobamos si tiene reservas pendientes o confirmadas.
    const hasActiveBookings = clientBookings.some((booking) => {
      return (
        booking.status === 'Confirmada' ||
        booking.status === 'Pendiente'
      )
    })

    // Impedimos la operación si existen reservas activas.
    if (hasActiveBookings) {
      window.alert(
        `No se puede eliminar a ${clientToDelete.name} porque tiene reservas pendientes o confirmadas.`
      )

      return
    }

    // Solicitamos confirmación antes de desactivar el cliente.
    const confirmed = window.confirm(
      `¿Estás seguro de que quieres eliminar a ${clientToDelete.name}?`
    )

    // Si el usuario cancela, detenemos la operación.
    if (!confirmed) {
      return
    }

    try {
      // Limpiamos cualquier error anterior.
      setError('')

      // Solicitamos al backend que desactive el cliente.
      await deleteClient(id)

      // Retiramos el cliente del listado visible.
      setClients((currentClients) =>
        currentClients.filter((client) => client.id !== id)
      )

      // Cerramos su historial si estaba abierto.
      if (historyClient?.id === id) {
        handleCloseHistory()
      }

    } catch (error) {
      // Mostramos cualquier error devuelto por la API.
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo desactivar el cliente'
      )
    }
  }

  // Filtramos los clientes según la búsqueda.
  const filteredClients = clients.filter((client) => {
    const search = searchTerm.toLowerCase()

    return (
      client.name.toLowerCase().includes(search) ||
      client.email.toLowerCase().includes(search) ||
      client.phone.includes(search)
    )
  })

  return (
    <section className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Gestión de clientes
          </h1>

          <p className="mt-2 text-slate-500">
            Consulta y administra la información de tus clientes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsFormOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Nuevo cliente
        </button>
      </div>
      {/* Mensaje de error de comunicación con el backend. */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Mostramos el formulario cuando queremos crear o editar. */}
      {isFormOpen && (
        <ClientForm
          // Si existe editingClient, rellenamos el formulario.
          initialClient={editingClient ?? undefined}

          // Enviamos todos los clientes para comprobar correos duplicados.
          existingClients={clients}

          // Elegimos la función según el modo de trabajo.
          onSave={
            editingClient
              ? handleUpdateClient
              : handleSaveClient
          }

          // Al cancelar, cerramos el formulario y limpiamos la selección.
          onCancel={() => {
            setIsFormOpen(false)
            setEditingClient(null)
          }}
        />
      )}

      {/* Indicador de clientes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Users size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total de clientes
            </p>

            <p className="text-2xl font-bold text-slate-800">
              {clients.length}
            </p>
          </div>
        </div>
      </div>

      {/* Buscador */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar por nombre, correo o teléfono..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Tabla de clientes */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Cliente
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Correo electrónico
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Teléfono
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Fecha de registro
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Acciones
                </th>
              </tr>
            </thead>

            {/* Hola */}
            <tbody className="divide-y divide-slate-100">

              {/* Mientras esperamos la respuesta del backend. */}
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    Cargando clientes...
                  </td>
                </tr>

              ) : filteredClients.length > 0 ? (

                // Cuando tenemos clientes, mostramos sus registros.
                filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">
                        {client.name}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {client.email}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {client.phone}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(
                        `${client.createdAt}T00:00:00`
                      ).toLocaleDateString('es-ES')}
                    </td>

                    {/* Acciones disponibles para cada cliente. */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">

                        {/* Consultar historial de reservas. */}
                        <button
                          type="button"
                          onClick={() => handleViewHistory(client)}
                          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-emerald-600 transition hover:bg-emerald-50"
                          aria-label={`Ver historial de ${client.name}`}
                        >
                          <Users size={16} />
                          Historial
                        </button>

                        {/* Editar cliente. */}
                        <button
                          type="button"
                          onClick={() => handleEditClient(client)}
                          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                          aria-label={`Editar cliente ${client.name}`}
                        >
                          <Pencil size={16} />
                          Editar
                        </button>

                        {/* Desactivar cliente. */}
                        <button
                          type="button"
                          onClick={() => handleDeleteClient(client.id)}
                          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                          aria-label={`Eliminar cliente ${client.name}`}
                        >
                          <Trash2 size={16} />
                          Eliminar
                        </button>

                      </div>
                    </td>
                  </tr>
                ))

              ) : (

                // Cuando la búsqueda no encuentra resultados.
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No se encontraron clientes.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>
            {/* Panel que muestra el historial del cliente seleccionado. */}
      {historyClient && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          {/* Encabezado del historial. */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Historial de reservas
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Reservas de {historyClient.name}
              </p>
            </div>

            {/* Botón para cerrar el historial. */}
            <button
              type="button"
              onClick={handleCloseHistory}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cerrar historial
            </button>

          </div>

          {/* Comprobamos si el cliente tiene reservas. */}
          {historyBookings.length === 0 ? (

            // Mensaje cuando no existen reservas asociadas.
            <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              Este cliente todavía no tiene reservas registradas.
            </p>

          ) : (

            // Mostramos todas las reservas encontradas.
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">

                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                      Servicio
                    </th>

                    <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                      Fecha
                    </th>

                    <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                      Hora
                    </th>

                    <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                      Estado
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {historyBookings.map((booking) => (
                    <tr key={booking.id}>

                      <td className="px-4 py-4 text-sm font-medium text-slate-800">
                        {booking.service}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {new Date(
                          `${booking.date}T00:00:00`
                        ).toLocaleDateString('es-ES')}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {booking.time}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                          {booking.status}
                        </span>
                      </td>

                    </tr>
                  ))}

                </tbody>
              </table>
            </div>
          )}

        </div>
      )}
    </section>
  )
}

export default Clientes
