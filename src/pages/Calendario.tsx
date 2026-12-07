
// Hooks para gestionar el estado y cargar las reservas.
import { useEffect, useState } from 'react'

// Navegación entre páginas.
import { useNavigate } from 'react-router'

// Tipo de las reservas.
import type { Booking } from '../types/booking'

// Función para recuperar las reservas desde PostgreSQL.
import { getBookings } from '../services/booking.service'

// Iconos del calendario.
import { ChevronLeft, ChevronRight } from 'lucide-react'


// Definimos los tipos de visualizacion disponibles.
type CalendarView = 'mes' | 'semana' | 'dia'
// Definimos los nombres de los meses.
const months = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

// Definimos los días de la semana.
// Empezamos por lunes, como es habitual en España.
const weekDays = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
]

function Calendario() {
  // Inicializamos la mayoria entre las paginas de la aplicacion.
  const navigate = useNavigate()
  // Obtenemos la fecha actual.
  const today = new Date()

  // Fecha de referencia para calcular la semana que estamos visualizando.
  const [selectedDate, setSelectedDate] = useState(today)

  // Guardamos las reservas recuperadas desde PostgreSQL.
  const [bookings, setBookings] = useState<Booking[]>([])

  // Controlamos si las reservas todavía se están cargando.
  const [isLoading, setIsLoading] = useState(true)

  // Guardamos posibles errores de comunicación con la API.
  const [error, setError] = useState<string | null>(null)

  // Recuperamos las reservas cuando se muestra el calendario.
  useEffect(() => {
    async function loadBookings() {
      try {
        // Solicitamos las reservas al backend.
        const loadedBookings = await getBookings()

        // Actualizamos el estado del calendario.
        setBookings(loadedBookings)
      } catch (error) {
        // Guardamos el mensaje si falla la petición.
        setError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar las reservas.'
        )
      } finally {
        // Finalizamos el estado de carga.
        setIsLoading(false)
      }
    }

    loadBookings()
  }, [])
  // Guardamos la reserva que el usuario selecciona en el calendario.
  // null significa que todavia no hay ninguna reserva seleccionada.
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)

  // Guardamos la vista del calendario que esta seleccionada.
  // Inicialmente mostramos el calendario mensual.
  const [calendarView, setCalendarView] = useState<CalendarView>('mes')

  // Recordamos desde que vista hemos accedido a la vista diaria.
  const [previousCalendarView, setPreviousCalendarView] = useState<CalendarView>('mes')
  // Guardamos el mes y el año que queremos visualizar.
  const [currentMonth, setCurrentMonth] = useState(
    today.getMonth()
  )

  const [currentYear, setCurrentYear] = useState(
    today.getFullYear()
  )

  // Retrocedemos un mes.

  // Retrocedemos un mes o una semana, según la vista seleccionada.
  function handlePreviousMonth() {
    // Si estamos en la vista diaria, retrocedemos un día.
    if (calendarView === 'dia') {
      setSelectedDate((previousDate) => {
        const newDate = new Date(previousDate)
        newDate.setDate(newDate.getDate() - 1)
        return newDate
      })
      return
    }
    if (calendarView === 'semana') {
      // Retrocedemos exactamente siete días.
      setSelectedDate((previousDate) => {
        const newDate = new Date(previousDate)
        newDate.setDate(newDate.getDate() - 7)
        return newDate
      })
      return
    }

    // Navegación mensual: si estamos en enero, pasamos a diciembre del año anterior.
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear((year) => year - 1)
    } else {
      setCurrentMonth((month) => month - 1)
    }
  }

  // Avanzamos un mes o una semana, según la vista seleccionada.
  function handleNextMonth() {
    // Si estamos en la vista diaria, avanzamos un día.
    if (calendarView === 'dia') {
      setSelectedDate((previousDate) => {
        const newDate = new Date(previousDate)
        newDate.setDate(newDate.getDate() + 1)
        return newDate
      })
      return
    }
    if (calendarView === 'semana') {
      // Avanzamos exactamente siete días.
      setSelectedDate((previousDate) => {
        const newDate = new Date(previousDate)
        newDate.setDate(newDate.getDate() + 7)
        return newDate
      })
      return
    }

    // Navegación mensual: si estamos en diciembre, pasamos a enero del año siguiente.
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear((year) => year + 1)
    } else {
      setCurrentMonth((month) => month + 1)
    }
  }

  // Volvemos a la fecha actual.
  function handleToday() {
    const currentDate = new Date()

    setSelectedDate(currentDate)
    setCurrentMonth(currentDate.getMonth())
    setCurrentYear(currentDate.getFullYear())
  }


  // Calculamos el lunes de la semana seleccionada.
  const weekStart = new Date(selectedDate)

  // Obtenemos el día de la semana.
  // JavaScript utiliza 0 para domingo y 1 para lunes.
  const dayOfWeek = weekStart.getDay()

  // Calculamos cuántos días debemos retroceder para llegar al lunes.
  // Si hoy es domingo, retrocedemos seis días.
  const daysToMonday = (dayOfWeek + 6) % 7

  // Situamos la fecha en el lunes correspondiente.
  weekStart.setDate(weekStart.getDate() - daysToMonday)

  // Generamos los siete días de la semana.
  const weekDates = Array.from({ length: 7 }, (_, index) => {
    // Creamos una copia del lunes.
    const date = new Date(weekStart)

    // Avanzamos tantos días como indique la posición.
    date.setDate(weekStart.getDate() + index)

    // Devolvemos la fecha calculada.
    return date
  })
  // Calculamos cuántos días tiene el mes seleccionado.
  const daysInMonth = new Date(
    currentYear,
    currentMonth + 1,
    0
  ).getDate()

  // Calculamos el día de la semana en que empieza el mes.
  // JavaScript considera domingo como 0 y lunes como 1.
  // Con esta operación convertimos lunes en 0 y domingo en 6.
  const firstDayOfMonth =
    (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7

  // Generamos una lista con todos los días del mes.
  const days = Array.from(
    { length: daysInMonth },
    (_, index) => index + 1
  )

  return (
    <section>
      {/* Cabecera de la página */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Calendario
        </h1>

        <p className="mt-2 text-slate-500">
          Consulta y organiza las citas de tu negocio.
        </p>
      </div>

      {/* Estado de carga de las reservas */}
      {isLoading && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-blue-50 p-4 text-sm text-blue-700"
        >
          Cargando reservas desde PostgreSQL...
        </div>
      )}

      {/* Mensaje si ocurre un error al recuperar las reservas */}
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          No se pudieron cargar las reservas: {error}
        </div>
      )}

      {/* Contenedor principal */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        {/* Cabecera de navegación del calendario */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">


          {/* Título del periodo que estamos visualizando */}
          {/* Título del periodo que estamos visualizando */}
          <h2 className="text-xl font-bold text-slate-800">
            {calendarView === 'mes'
              ? `${months[currentMonth]} ${currentYear}`
              : calendarView === 'semana'
                ? `Semana del ${weekDates[0].toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                  })} al ${weekDates[6].toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}`
                : 'Vista diaria'}
          </h2>

          {/* Selector de las vistas del calendario */}
          <div className="flex items-center rounded-lg border border-slate-200 p-1">

            {/* Vista mensual */}
            <button
              type="button"
              onClick={() => {
                setCurrentMonth(selectedDate.getMonth())
                setCurrentYear(selectedDate.getFullYear())
                setCalendarView('mes')
              }}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                calendarView === 'mes'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Mes
            </button>

            {/* Vista semanal */}
            <button
              type="button"
              onClick={() => setCalendarView('semana')}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                calendarView === 'semana'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Semana
            </button>

            {/* Vista diaria */}
            <button
              type="button"
              onClick={() => setCalendarView('dia')}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                calendarView === 'dia'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Día
            </button>

            {/* Mostramos los siete días cuando seleccionamos la vista semanal */}

            {/* Vista semanal: mostramos las reservas de cada uno de los siete días */}
            {calendarView === 'semana' && (
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-7">

                {weekDates.map((date) => {
                  // Convertimos la fecha en formato YYYY-MM-DD.
                  // Así podemos compararla con booking.date.
                  const currentDate = [
                    date.getFullYear(),
                    String(date.getMonth() + 1).padStart(2, '0'),
                    String(date.getDate()).padStart(2, '0'),
                  ].join('-')

                  // Comprobamos si este día corresponde al día actual.
                  const isToday = date.toDateString() === today.toDateString()

                  // Recuperamos las reservas correspondientes a este día.
                  const dayBookings = bookings.filter(
                    (booking) => booking.date === currentDate
                  )

                  return (
                    <div
                      key={currentDate}
                      className={`min-h-40 rounded-xl border p-2 transition-colors ${
                        isToday
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      {/* Nombre del día de la semana */}
                      <p className="text-center text-xs font-medium text-slate-500">
                        {weekDays[(date.getDay() + 6) % 7]}
                      </p>

                      {/* Número del día */}
                      {/* Número del día: permite abrir la vista diaria */}
                      <div className="my-2 flex justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            // Recordamos que hemos entrado desde la vista semanal.
                            setPreviousCalendarView('semana')

                            // Seleccionamos la fecha pulsada.
                            setSelectedDate(new Date(date))

                            // Cambiamos a la vista diaria.
                            setCalendarView('dia')
                          }}
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-transform hover:scale-110 ${
                            isToday
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-700 hover:bg-blue-100'
                          }`}
                          aria-label={`Ver reservas del día ${date.getDate()}`}
                        >
                          {date.getDate()}
                        </button>
                      </div>

                      {/* Reservas correspondientes a este día */}
                      <div className="space-y-2">
                        {dayBookings.map((booking) => (
                          <button
                            type="button"
                            key={booking.id}
                            onClick={() => setSelectedBooking(booking)}
                            className={`block w-full rounded-lg border px-2 py-2 text-left shadow-sm transition-all hover:shadow-md ${
                              booking.status === 'Confirmada'
                                ? 'border-green-400 bg-green-100 text-green-900 hover:bg-green-200'
                                : booking.status === 'Pendiente'
                                  ? 'border-orange-400 bg-orange-100 text-orange-900 hover:bg-orange-200'
                                  : 'border-red-400 bg-red-100 text-red-900 hover:bg-red-200'
                            }`}
                            title={`${booking.time} - ${booking.client} - ${booking.service}`}
                          >
                            {/* Hora y nombre del cliente */}
                            <span className="block truncate text-xs font-bold">
                              {booking.time} · {booking.client}
                            </span>

                            {/* Nombre del servicio */}
                            <span className="mt-1 block truncate text-xs">
                              {booking.service}
                            </span>

                            {/* Estado de la reserva */}
                            <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-wide">
                              {booking.status}
                            </span>
                          </button>
                        ))}

                        {/* Mensaje cuando no hay reservas */}
                        {dayBookings.length === 0 && (
                          <p className="py-2 text-center text-xs text-slate-400">
                            Sin reservas
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}



              </div>
            )}

            {/* Hola */}

            {/* Vista diaria: mostramos todas las reservas de la fecha seleccionada */}
            {calendarView === 'dia' && (() => {
              // Convertimos la fecha seleccionada a YYYY-MM-DD.
              const currentDate = [
                selectedDate.getFullYear(),
                String(selectedDate.getMonth() + 1).padStart(2, '0'),
                String(selectedDate.getDate()).padStart(2, '0'),
              ].join('-')

              // Comprobamos si estamos visualizando el día actual.
              const isToday = selectedDate.toDateString() === today.toDateString()

              // Filtramos las reservas correspondientes al día seleccionado.
              // Después las ordenamos por hora, de menor a mayor.
              const dayBookings = bookings
                .filter((booking) => booking.date === currentDate)
                .sort((a, b) => a.time.localeCompare(b.time))

              return (
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">

                  {/* Botón para regresar a la vista anterior */}
                  <div className="mb-4">
                    <button
                      type="button"
                      onClick={() => setCalendarView(previousCalendarView)}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      ← Volver a {previousCalendarView === 'mes' ? 'Mes' : 'Semana'}
                    </button>
                  </div>

                  {/* Cabecera del día seleccionado */}
                  <div className="mb-5 border-b border-slate-100 pb-4">
                    <p className="text-sm font-medium text-slate-500">
                      {isToday ? 'Hoy' : 'Día seleccionado'}
                    </p>

                    <h3 className="text-xl font-bold capitalize text-slate-800">
                      {selectedDate.toLocaleDateString('es-ES', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </h3>
                  </div>

                  {/* Listado de reservas del día */}
                  <div className="space-y-3">

                    {dayBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex flex-col gap-3 sm:flex-row sm:items-center"
                      >
                        {/* Hora de la reserva */}
                        <div className="w-20 shrink-0">
                          <span className="text-lg font-bold text-slate-700">
                            {booking.time}
                          </span>
                        </div>

                        {/* Información de la reserva */}
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(booking)}
                          className={`flex-1 rounded-xl border p-4 text-left shadow-sm transition-all hover:shadow-md ${
                            booking.status === 'Confirmada'
                              ? 'border-green-400 bg-green-100 text-green-900 hover:bg-green-200'
                              : booking.status === 'Pendiente'
                                ? 'border-orange-400 bg-orange-100 text-orange-900 hover:bg-orange-200'
                                : 'border-red-400 bg-red-100 text-red-900 hover:bg-red-200'
                          }`}
                          title={`${booking.time} - ${booking.client} - ${booking.service}`}
                        >
                          {/* Nombre del cliente */}
                          <span className="block font-bold">
                            {booking.client}
                          </span>

                          {/* Servicio contratado */}
                          <span className="mt-1 block text-sm">
                            {booking.service}
                          </span>

                          {/* Estado de la reserva */}
                          <span className="mt-2 inline-block text-xs font-extrabold uppercase tracking-wide">
                            {booking.status}
                          </span>
                        </button>
                      </div>
                    ))}

                    {/* Mensaje cuando no hay reservas */}
                    {dayBookings.length === 0 && (
                      <div className="rounded-lg bg-slate-50 p-8 text-center">
                        <p className="font-medium text-slate-500">
                          No hay reservas para este día.
                        </p>
                        <p className="mt-1 text-sm text-slate-400">
                          Selecciona otra fecha o crea una nueva reserva.
                        </p>
                      </div>
                    )}

                  </div>
                </div>
              )
            })()}



          </div>

          {/* Controles de navegación */}
          <div className="flex items-center gap-2">

            {/* Mes anterior */}
            <button
              type="button"
              onClick={handlePreviousMonth}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100"
              aria-label="Mes anterior"
            >
              <ChevronLeft size={20} />
            </button>

            {/* Volver a hoy */}
            <button
              type="button"
              onClick={handleToday}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              Hoy
            </button>

            {/* Mes siguiente */}
            <button
              type="button"
              onClick={handleNextMonth}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100"
              aria-label="Mes siguiente"
            >
              <ChevronRight size={20} />
            </button>

          </div>
        </div>
        {/* Leyenda para identificar los estados de las reservas */}
        <div className="mb-4 flex flex-wrap items-center gap-4">

          {/* Reservas confirmadas */}
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border border-green-500 bg-green-300"></span>
            <span className="text-sm font-medium text-slate-700">
              Confirmadas
            </span>
          </div>

          {/* Reservas pendientes */}
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border border-orange-500 bg-orange-300"></span>
            <span className="text-sm font-medium text-slate-700">
              Pendientes
            </span>
          </div>

          {/* Reservas canceladas */}
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border border-red-500 bg-red-300"></span>
            <span className="text-sm font-medium text-slate-700">
              Canceladas
            </span>
          </div>

        </div>

        {/* Cuadrícula de los días de la semana */}
        <div className="grid grid-cols-7 gap-2">

          {/* Nombres de los días */}
          {weekDays.map((day) => (
            <div
              key={day}
              className="py-3 text-center text-xs font-semibold text-slate-500 sm:text-sm"
            >
              {day}
            </div>
          ))}

          {/* Espacios vacíos antes del primer día */}
          {Array.from(
            { length: firstDayOfMonth },
            (_, index) => (
              <div key={`empty-${index}`} />
            )
          )}

          {/* Días del mes */}
          {days.map((day) => {

            // Comprobamos si el día corresponde a hoy.
            const isToday =
              day === today.getDate() &&
              currentMonth === today.getMonth() &&
              currentYear === today.getFullYear()

            // Construimos la fecha completa del dia actual.
            const currentDate = [
              currentYear,
              String(currentMonth + 1).padStart(2, '0'),
              String(day).padStart(2, '0'),
            ].join('-')

            // Recuperamos las reservas correspondientes a este dia.
            const dayBookings = bookings.filter(
              (booking) => booking.date === currentDate
            )

            {/* Hola */}
            return (
              <div
                key={day}
                className={`min-h-24 rounded-xl border p-2 transition-colors ${
                  isToday
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                {/* Botón para acceder a la vista diaria */}
                <button
                  type="button"
                  onClick={() => {
                    // Recordamos que venimos de la vista mensual.
                    setPreviousCalendarView('mes')

                    // Seleccionamos el día correspondiente.
                    setSelectedDate(new Date(currentYear, currentMonth, day))

                    // Abrimos la vista diaria.
                      setCalendarView('dia')
                    }}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium transition-colors hover:bg-blue-100 ${
                      isToday
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700'
                    }`}
                    aria-label={`Ver reservas del día ${day}`}
                  >
                    {day}
                  </button>

                {/* Reservas correspondientes a este día */}
                <div className="mt-2 space-y-1">


                  {dayBookings.map((booking) => (
                    <button
                      type="button"
                      key={booking.id}
                      onClick={() => setSelectedBooking(booking)}
                      className={`block w-full rounded-lg border px-2 py-2 text-left shadow-sm transition-all hover:shadow-md ${
                        booking.status === 'Confirmada'
                          ? 'border-green-400 bg-green-100 text-green-900 hover:bg-green-200'
                          : booking.status === 'Pendiente'
                            ? 'border-orange-400 bg-orange-100 text-orange-900 hover:bg-orange-200'
                            : 'border-red-400 bg-red-100 text-red-900 hover:bg-red-200'
                      }`}
                      title={`${booking.time} - ${booking.client} - ${booking.service}`}
                    >
                      {/* Hora y nombre del cliente */}
                      <span className="block truncate text-xs font-bold">
                        {booking.time} · {booking.client}
                      </span>

                      {/* Nombre del servicio */}
                      <span className="mt-1 block truncate text-xs">
                        {booking.service}
                      </span>

                      {/* Indicador textual del estado */}
                      <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-wide">
                        {booking.status}
                      </span>
                    </button>
                  ))}


                </div>
              </div>
            )
          })}

        </div>
      </div>

      {/* Ventana modal con los detalles de la reserva seleccionada */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          {/* Contenedor de la ventana */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >

            {/* Cabecera de la ventana */}
            <div className="mb-6 flex items-center justify-between">
              <h2
                id="booking-modal-title"
                className="text-xl font-bold text-slate-800"
              >
                Detalles de la reserva
              </h2>

              {/* Botón para cerrar la ventana */}
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg px-3 py-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                aria-label="Cerrar ventana"
              >
                ✕
              </button>

              {/* Boton para editar la reserva seleccionada. */}
              <button
                type="button"
                onClick={() => {
                  // Comprobamos que existe una reserva seleccionada.
                  if (!selectedBooking) return
                  // Guardamos el identificador de la reserva.
                  const bookingId = selectedBooking.id

                  // Cerramos el modal del calendario.
                  setSelectedBooking(null)

                  // Navegamos a Reservas enviando el ID por la URL.
                  navigate(`/reservas?editar=${bookingId}&origen=calendario`)
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Editar reserva
              </button>
            </div>

            {/* Información de la reserva */}
            <div className="space-y-4">

              <div>
                <p className="text-sm text-slate-500">Cliente</p>
                <p className="font-semibold text-slate-800">
                  {selectedBooking.client}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Servicio</p>
                <p className="font-semibold text-slate-800">
                  {selectedBooking.service}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Fecha</p>
                <p className="font-semibold text-slate-800">
                  {selectedBooking.date}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Hora</p>
                <p className="font-semibold text-slate-800">
                  {selectedBooking.time}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Estado</p>

                <span
                  className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${
                    selectedBooking.status === 'Confirmada'
                      ? 'bg-green-100 text-green-700'
                      : selectedBooking.status === 'Pendiente'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-red-100 text-red-700'
                  }`}
                >
                  {selectedBooking.status}
                </span>
              </div>

            </div>

            {/* Pie de la ventana */}
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  )
}

export default Calendario
