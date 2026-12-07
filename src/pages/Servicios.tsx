// useState permite gestionar los datos y estados de la página.
// useEffect permite cargar los servicios cuando se abre la página.
import { useEffect, useState } from 'react'

// Importamos el tipo Service.
import type { Service } from '../types/service'

// Importamos las reservas iniciales.
import { getBookings } from '../services/booking.service'

// Importamos las operaciones de servicios contra la API.
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from '../services/service.service'

// Iconos para las acciones.
import { Plus, Pencil, Trash2 } from 'lucide-react'

// Formulario para crear o editar servicios.
import ServiceForm from '../components/services/ServiceForm'

// Página principal de gestión de servicios.
function Servicios() {

  // Controla si el formulario está visible.
  const [isFormOpen, setIsFormOpen] = useState(false)

  // Guarda el servicio que estamos editando.
  // Si vale null, significa que estamos creando uno nuevo.
  const [editingService, setEditingService] = useState<Service | null>(null)

  // Guarda los servicios recuperados desde PostgreSQL.
  const [services, setServices] = useState<Service[]>([])

  // Indica si estamos cargando los servicios desde la API.
  const [isLoading, setIsLoading] = useState(true)

  // Indica si estamos guardando o modificando un servicio.
  const [isSaving, setIsSaving] = useState(false)

  // Guarda los posibles errores de comunicación con la API.
  const [error, setError] = useState<string | null>(null)

    // Carga los servicios registrados en PostgreSQL.
  useEffect(() => {

    // Recuperamos los servicios mediante la API.
    async function loadServices() {
      try {
        // Activamos el indicador de carga.
        setIsLoading(true)

        // Limpiamos cualquier error anterior.
        setError(null)

        // Solicitamos los servicios al backend.
        const loadedServices = await getServices()

        // Actualizamos el estado de React.
        setServices(loadedServices)

      } catch (error) {

        // Mostramos un mensaje comprensible si falla la petición.
        setError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar los servicios.'
        )

      } finally {

        // Desactivamos el indicador de carga.
        setIsLoading(false)
      }
    }

    // Ejecutamos la carga inicial.
    loadServices()

  }, [])

  // Prepara el formulario para crear un servicio.
  function handleOpenCreateForm() {

    // Indicamos que no estamos editando ningún servicio.
    setEditingService(null)

    // Mostramos el formulario.
    setIsFormOpen(true)
  }

  // Prepara el formulario para editar un servicio existente.
  function handleOpenEditForm(service: Service) {

    // Guardamos el servicio seleccionado.
    setEditingService(service)

    // Mostramos el formulario.
    setIsFormOpen(true)
  }

  // Procesa el guardado, tanto al crear como al editar.
  async function handleSubmitService(
    serviceData: Omit<Service, 'id'>
  ) {

    try {

      // Indicamos que estamos guardando un servicio.
      setIsSaving(true)

      // Limpiamos posibles errores anteriores.
      setError(null)

      // Adaptamos los datos del formulario al formato del backend.
      const servicePayload = {
        name: serviceData.name,
        description: serviceData.description,
        duration: serviceData.duration,
        price: serviceData.price,

        // Convertimos el estado de texto en un booleano.
        isActive: serviceData.status === 'Activo',
      }

      // Comprobamos si estamos editando un servicio existente.
      if (editingService) {

        // Enviamos los cambios a PostgreSQL.
        const updatedService = await updateService(
          editingService.id,
          servicePayload
        )

        // Actualizamos el servicio modificado en React.
        setServices((currentServices) =>
          currentServices.map((service) =>
            service.id === updatedService.id
              ? updatedService
              : service
          )
        )

      } else {

        // Creamos el servicio directamente en PostgreSQL.
        const newService = await createService(servicePayload)

        // Incorporamos el servicio devuelto por el backend.
        setServices((currentServices) => [
          ...currentServices,
          newService,
        ])
      }

      // Cerramos el formulario solamente si el guardado funciona.
      setIsFormOpen(false)

      // Limpiamos el servicio seleccionado.
      setEditingService(null)

    } catch (error) {

      // Mostramos el error si falla la operación.
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar el servicio.'
      )

    } finally {

      // Finalizamos el estado de guardado.
      setIsSaving(false)
    }
  }

  // Cancela el formulario sin guardar los cambios.
  function handleCancelForm() {

    // Cerramos el formulario.
    setIsFormOpen(false)

    // Limpiamos el servicio seleccionado.
    setEditingService(null)
  }

    // Desactiva un servicio si no tiene reservas asociadas.
  async function handleDeleteService(service: Service) {

    // Recuperamos las reservas reales desde PostgreSQL.
    const bookings = await getBookings()

    // Comprobamos si existe alguna reserva asociada al servicio.
    const hasBookings = bookings.some(
      (booking) => booking.serviceId === service.id
    )

    // Si existen reservas asociadas, impedimos la desactivación.
    if (hasBookings) {
      window.alert(
        `No puedes desactivar "${service.name}" porque tiene reservas asociadas.`
      )
      return
    }

    // Solicitamos confirmación antes de desactivar.
    const confirmed = window.confirm(
      `¿Estás seguro de que quieres desactivar el servicio "${service.name}"?`
    )

    // Si el usuario cancela, detenemos la operación.
    if (!confirmed) {
      return
    }

    try {

      // Indicamos que estamos realizando una operación.
      setIsSaving(true)

      // Limpiamos errores anteriores.
      setError(null)

      // Solicitamos al backend la desactivación.
      await deleteService(service.id)

      // Actualizamos el estado local sin borrar el registro.
      setServices((currentServices) =>
        currentServices.map((item) =>
          item.id === service.id
            ? { ...item, status: 'Inactivo' }
            : item
        )
      )

    } catch (error) {

      // Mostramos cualquier error devuelto por la API.
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo desactivar el servicio.'
      )

    } finally {

      // Finalizamos el estado de operación.
      setIsSaving(false)
    }
  }

  return (
    <section className="space-y-6">

      {/* Mensaje mientras recuperamos los servicios de PostgreSQL. */}
      {isLoading && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
          Cargando servicios...
        </div>
      )}

      {/* Mensaje cuando ocurre un error con la API. */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Indicador de operaciones en curso. */}
      {isSaving && (
        <div className="text-sm text-slate-500">
          Guardando cambios...
        </div>
      )}
      {/* Encabezado de la página. */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        {/* Título y descripción. */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Servicios
          </h1>

          <p className="mt-2 text-slate-500">
            Configura los servicios, sus duraciones y disponibilidad.
          </p>
        </div>

        {/* Botón para abrir el formulario de creación. */}
        <button
          type="button"
          onClick={handleOpenCreateForm}
          disabled={isSaving || isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Nuevo servicio
        </button>

      </div>

      {/* Formulario para crear o editar servicios. */}
      {isFormOpen && (
        <ServiceForm
          key={editingService?.id ?? 'new'}
          initialService={editingService ?? undefined}
          onSave={handleSubmitService}
          onCancel={handleCancelForm}
        />
      )}

      {/* Resumen de servicios registrados. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* Total de servicios. */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Total de servicios
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-800">
            {services.length}
          </p>
        </div>

        {/* Servicios activos. */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Servicios activos
          </p>

          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {services.filter((service) => service.status === 'Activo').length}
          </p>
        </div>

        {/* Servicios inactivos. */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Servicios inactivos
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-500">
            {services.filter((service) => service.status === 'Inactivo').length}
          </p>
        </div>

      </div>

      {/* Tabla de servicios. */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Cabecera de la tabla. */}
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-800">
            Listado de servicios
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Servicios disponibles en la aplicación.
          </p>
        </div>

        {/* Contenedor con desplazamiento horizontal para móviles. */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[800px] text-left">

            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Servicio
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Duración
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Precio
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Estado
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                  Acciones
                </th>

              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {services.map((service) => (

                <tr key={service.id} className="hover:bg-slate-50">

                  {/* Nombre y descripción. */}
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-800">
                      {service.name}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {service.description}
                    </p>
                  </td>

                  {/* Duración del servicio. */}
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {service.duration} min
                  </td>

                  {/* Precio del servicio. */}
                  <td className="px-6 py-4 text-sm font-medium text-slate-800">
                    {service.price.toFixed(2)} €
                  </td>

                  {/* Estado del servicio. */}
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        service.status === 'Activo'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {service.status}
                    </span>
                  </td>

                  {/* Acción para editar el servicio. */}
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => handleOpenEditForm(service)}
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                      Editar
                    </button>

                    {/* Botón para desactivar el servicio. */}
                    <button
                      type="button"
                      onClick={() => handleDeleteService(service)}
                      disabled={isSaving || service.status === 'Inactivo'}
                      className="inline-flex items-center gap-2 rounded-lg px-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                      {service.status === 'Activo' ? 'Desactivar' : 'Desactivado'}
                    </button>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>
      </div>

    </section>
  )
}

export default Servicios
