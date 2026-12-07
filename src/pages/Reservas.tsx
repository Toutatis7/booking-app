import { useEffect, useState } from 'react'

// Importamos el hook para leer y modificar los parametros de la URL.
import { useNavigate, useSearchParams } from 'react-router'

import { CalendarDays, Clock, Users, Search, Plus, Trash2, } from 'lucide-react'

import type { Booking, BookingStatus } from '../types/booking'

// Importamos las funciones para gestionar reservas desde PostgreSQL.
import {
  getBookings,
  createBooking,
  updateBooking,
  deleteBooking,
} from '../services/booking.service'

import BookingForm from '../components/bookings/BookingForm'

import Toast from '../components/ui/Toast'

import type { ToastType } from '../components/ui/Toast'

// Importamos el tipo Client.
import type { Client } from '../types/client'

// Importamos el tipo Service.
import type { Service } from '../types/service'

// Importamos la función para recuperar los servicios desde el backend.
import { getServices } from '../services/service.service'

// Importamos la función para recuperar los clientes desde el backend.
import { getClients } from '../services/client.service'

// Devuelve los estilos visuales según el estado.
function getStatusStyles(status: BookingStatus) {
  switch (status) {
    case 'Confirmada':
      return 'bg-green-50 text-green-700'

    case 'Pendiente':
      return 'bg-orange-50 text-orange-700'

    case 'Cancelada':
      return 'bg-red-50 text-red-700'
  }
}

function Reservas() {
  // Recuperamos los parametros que llegan en la direccion URL.
  const [searchParams, setSearchParams ] = useSearchParams()

  // Preparamos la navegacion para poder regresar a otra pagina.
  const navigate = useNavigate()

  // Obtenemos el identificador de la reserva que queremos editar.
  const bookingIdParam = searchParams.get('editar')

  // Comprobamos si la edicion comenzo desde el calendario.
  const [returnToCalendar, setReturnToCalendar] = useState(
    () => searchParams.get('origen') === 'calendario'
  )
  // Guardamos los clientes recuperados desde el backend.
  const [clients, setClients] = useState<Client[]>([])

  // Controlamos si todavía estamos cargando los clientes.
  const [isClientsLoading, setIsClientsLoading] = useState(true)

  // Guardamos posibles errores al recuperar los clientes.
  const [clientsError, setClientsError] = useState<string | null>(null)

  // Recuperamos los clientes desde la API cuando se carga la página.
  useEffect(() => {
    async function loadClients() {
      try {
        // Solicitamos los clientes al backend.
        const clientsData = await getClients()

        // Guardamos los clientes recibidos.
        setClients(clientsData)
      } catch (error) {
        // Guardamos el mensaje si falla la petición.
        setClientsError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar los clientes.'
        )
      } finally {
        // Finalizamos el estado de carga.
        setIsClientsLoading(false)
      }
    }

    loadClients()
  }, [])

  // Guardamos los servicios recuperados desde el backend.
  const [services, setServices] = useState<Service[]>([])

  // Controlamos si todavía estamos cargando los servicios.
  const [isServicesLoading, setIsServicesLoading] = useState(true)

  // Guardamos posibles errores al recuperar los servicios.
  const [servicesError, setServicesError] = useState<string | null>(null)

  // Recuperamos los servicios desde la API cuando se carga la página.
  useEffect(() => {
    async function loadServices() {
      try {
        // Solicitamos los servicios al backend.
        const servicesData = await getServices()

        // Guardamos los servicios recibidos.
        setServices(servicesData)
      } catch (error) {
        // Mostramos un mensaje si falla la petición.
        setServicesError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar los servicios.'
        )
      } finally {
        // Finalizamos el estado de carga.
        setIsServicesLoading(false)
      }
    }

    loadServices()
  }, [])
  // Guardamos las reservas recuperadas desde PostgreSQL.
  const [bookings, setBookings] = useState<Booking[]>([])

  // Controlamos si todavía estamos cargando las reservas.
  const [isBookingsLoading, setIsBookingsLoading] = useState(true)

  // Guardamos posibles errores al recuperar las reservas.
  const [bookingsError, setBookingsError] = useState<string | null>(null)

  // Recuperamos las reservas desde la API al entrar en la página.
  useEffect(() => {
    async function loadBookings() {
      try {
        // Solicitamos las reservas al backend.
        const bookingsData = await getBookings()

        // Guardamos las reservas recibidas.
        setBookings(bookingsData)
      } catch (error) {
        // Guardamos el mensaje si falla la petición.
        setBookingsError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar las reservas.'
        )
      } finally {
        // Finalizamos el estado de carga.
        setIsBookingsLoading(false)
      }
    }

    loadBookings()
  }, [])


  // Controla si mostramos el formulario.
  const [isFormOpen, setIsFormOpen] = useState(false)

  // Guarda la reserva que estamos editando.
  // Si es null, estamos creando una reserva nueva.
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null)

  // Texto introducido en el buscador.
  const [searchTerm, setSearchTerm] = useState('')

  // Estado seleccionado en el filtro.
  const [statusFilter, setStatusFilter] = useState('Todas')

  // Controla la notificación que se muestra.
  const [toast, setToast] = useState<{
    message: string
    type: ToastType
  } | null>(null)

  // Filtramos las reservas según la búsqueda y el estado.
  const filteredBookings = bookings.filter((booking) => {

    const matchesSearch =
      booking.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.service.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === 'Todas' || booking.status === statusFilter

    return matchesSearch && matchesStatus
  })
  // Crea una nueva reserva en PostgreSQL.
  async function handleSaveBooking(
    newBooking: Omit<Booking, 'id'>
  ) {
    try {
      // Enviamos los datos a la API y esperamos la reserva creada.
      const createdBooking = await createBooking(newBooking)

      // Incorporamos la reserva devuelta por el backend a la tabla.
      setBookings((currentBookings) => [
        ...currentBookings,
        createdBooking,
      ])

      // Cerramos el formulario después de guardar correctamente.
      setIsFormOpen(false)

      // Mostramos una notificación de éxito.
      setToast({
        message: 'Reserva creada correctamente',
        type: 'success',
      })
    } catch (error) {
      // Mostramos el error si falla la petición al backend.
      setToast({
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo crear la reserva.',
        type: 'error',
      })
    }
  }

  // Actualiza los datos de una reserva existente.
  // Actualiza una reserva existente en PostgreSQL.
  async function handleUpdateBooking(updatedData: Omit<Booking, 'id'>) {

    // Comprobamos que existe una reserva seleccionada.
    if (!editingBooking) return

    try {
      // Enviamos los cambios a la API y esperamos la respuesta.
      const updatedBooking = await updateBooking(
        editingBooking.id,
        updatedData
      )

      // Actualizamos la reserva en el estado de React.
      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === updatedBooking.id
            ? updatedBooking
            : booking
        )
      )

      // Cerramos el formulario y limpiamos la edición.
      setIsFormOpen(false)
      setEditingBooking(null)

      // Mostramos una notificación de éxito.
      setToast({
        message: 'Reserva actualizada correctamente',
        type: 'success',
      })

      // Si venimos del calendario, regresamos a él.
      if (returnToCalendar) {
        navigate('/calendario')
      }

    } catch (error) {
      // Informamos si falla la actualización en el backend.
      setToast({
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo actualizar la reserva.',
        type: 'error',
      })
    }
  }

  // Abre el formulario con los datos de la reserva seleccionada.
  function handleEditBooking(booking: Booking) {
    setEditingBooking(booking)
    setIsFormOpen(true)
  }
  // Gestiona la edición solicitada desde la URL.
  useEffect(() => {
    // Si no hay identificador, no necesitamos hacer nada.
    if (!bookingIdParam) return

    // Esperamos a que termine la carga de reservas.
    if (isBookingsLoading) return

    // Buscamos la reserva solicitada.
    const booking = bookings.find(
      (item) => item.id === bookingIdParam
    )

    if (booking) {
      // Guardamos la reserva que queremos editar.
      setEditingBooking(booking)

      // Abrimos el formulario.
      setIsFormOpen(true)

      // Conservamos el origen de la navegación.
      setReturnToCalendar(searchParams.get('origen') === 'calendario')
    } else {
      // Avisamos si no encontramos la reserva.
      setToast({
        message: 'No se encontró la reserva que quieres editar.',
        type: 'error',
      })
    }

    // Eliminamos los parámetros de la URL después de procesarlos.
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams)

      nextParams.delete('editar')
      nextParams.delete('origen')

      return nextParams
    }, { replace: true })

  }, [
    bookingIdParam,
    bookings,
    isBookingsLoading,
    searchParams,
    setSearchParams,
  ])
  // Cancela una reserva en PostgreSQL.
  async function handleDeleteBooking(id: string) {
    // Pedimos confirmación antes de cancelar.
    const confirmed = window.confirm(
      '¿Estás seguro de que quieres cancelar esta reserva?'
    )

    // Si el usuario no confirma, detenemos la operación.
    if (!confirmed) return

    try {
      // Enviamos la petición al backend.
      await deleteBooking(id)

      // Actualizamos la reserva en la interfaz.
      // No la eliminamos: cambiamos su estado a Cancelada.
      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === id
            ? { ...booking, status: 'Cancelada' }
            : booking
        )
      )

      // Mostramos una notificación de éxito.
      setToast({
        message: 'Reserva cancelada correctamente',
        type: 'success',
      })
    } catch (error) {
      // Mostramos el error si falla la petición.
      setToast({
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo cancelar la reserva.',
        type: 'error',
      })
    }
  }

  return (
    <section>

      {/* Cabecera de la página */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Gestión de reservas
        </h1>

        <p className="mt-2 text-slate-500">
          Consulta y administra todas las reservas de tus clientes.
        </p>
      </div>
      {/* Estado de carga de los servicios */}
      {isServicesLoading && (
        <p className="mb-4 text-sm text-slate-500">
          Cargando servicios...
        </p>
      )}

      {/* Error al recuperar los servicios */}
      {servicesError && (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {servicesError}
        </p>
      )}
      {/* Estado de carga de las reservas */}
      {isBookingsLoading && (
        <p className="mb-4 text-sm text-slate-500">
          Cargando reservas...
        </p>
      )}

      {/* Error al recuperar las reservas */}
      {bookingsError && (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {bookingsError}
        </p>
      )}

      {/* Estado de carga de los clientes */}
      {isClientsLoading && (
        <p className="mb-4 text-sm text-slate-500">
          Cargando clientes...
        </p>
      )}

      {/* Error al recuperar los clientes */}
      {clientsError && (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {clientsError}
        </p>
      )}

      {/* Indicadores rápidos */}
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <CalendarDays className="text-blue-600" size={22} />

            <span className="text-sm text-slate-500">
              Total de reservas
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-800">
            {bookings.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <Clock className="text-orange-600" size={22} />

            <span className="text-sm text-slate-500">
              Pendientes
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-800">
            {bookings.filter(
              (booking) => booking.status === 'Pendiente'
            ).length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <Users className="text-green-600" size={22} />

            <span className="text-sm text-slate-500">
              Confirmadas
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-800">
            {bookings.filter(
              (booking) => booking.status === 'Confirmada'
            ).length}
          </p>
        </div>

      </div>

      {/* Botón para crear una reserva */}
      <div className="mb-6 flex justify-end">
        <button
          type="button"
          onClick={() => {
            // Limpiamos cualquier reserva que estuviera seleccionada para editar.
            setEditingBooking(null)
            // Indicamos que estamos creando una reserva nueva.
            setReturnToCalendar(false)
            // Abrimos el formulario en modo creacion.
            setIsFormOpen(true)
          }}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <Plus size={18} />
          Nueva reserva
        </button>
      </div>

      {/* Formulario de nueva reserva */}
        {isFormOpen && (
        <div className="mb-6">
          <BookingForm
            // Reserva que estamos editando, si existe.
            initialBooking={editingBooking ?? undefined}
            // Reservas existentes para controlar los conflictos horarios.
            existingBookings={bookings}
            // Clientes registrados que podremos seleccionar.
            existingClients={clients}
            existingServices={services}
            onSave={
              editingBooking
                ? handleUpdateBooking
                : handleSaveBooking
            }
            onCancel={() => {
              setIsFormOpen(false)
              setEditingBooking(null)
              setReturnToCalendar(false)
            }}
          />
        </div>
      )}

      {/* Buscador y filtros */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">

        {/* Buscador */}
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">

          <Search size={19} className="text-slate-400" />

          <input
            type="text"
            placeholder="Buscar por cliente o servicio..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />

        </div>

        {/* Filtro por estado */}
        <div className="flex items-center gap-3">

          <label
            htmlFor="statusFilter"
            className="whitespace-nowrap text-sm font-medium text-slate-600"
          >
            Estado:
          </label>

          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 sm:w-48"
          >
            <option value="Todas">Todas</option>
            <option value="Confirmada">Confirmadas</option>
            <option value="Pendiente">Pendientes</option>
            <option value="Cancelada">Canceladas</option>
          </select>

        </div>

      </div>

      {/* Tabla de reservas */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-800">
            Todas las reservas
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Listado completo de citas registradas
          </p>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Cliente
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Servicio
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Fecha
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Hora
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Estado
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Acciones
                </th>
              </tr>
            </thead>

            
            <tbody className="divide-y divide-slate-100">

              {filteredBookings.length > 0 ? (

                filteredBookings.map((booking: Booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-slate-50"
                  >

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-800">
                      {booking.client}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {booking.service}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {booking.date}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {booking.time}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(booking.status)}`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">

                        <button
                          type="button"
                          onClick={() => handleEditBooking(booking)}
                          className="rounded-lg px-3 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50"
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(booking.id)}
                          className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                          Eliminar
                        </button>

                      </div>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No se encontraron reservas.
                  </td>
                </tr>

              )}

            </tbody>


          </table>

        </div>

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

      </div>

    </section>
  )
}

export default Reservas
