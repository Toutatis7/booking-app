
import { useState } from 'react'

// Importamos las funciones y los tipos de nuestra API.
import {
  getApiHealth,
  getApiDatabaseHealth,
  type ApiHealth,
  type ApiDatabaseHealth,
} from '../services/api'

// Componente que comprueba las conexiones del backend.
export default function ApiConnectionTest() {

  // Guardamos la respuesta de Express.
  const [apiResult, setApiResult] = useState<ApiHealth | null>(null)

  // Guardamos la respuesta de PostgreSQL.
  const [databaseResult, setDatabaseResult] =
    useState<ApiDatabaseHealth | null>(null)

  // Guardamos posibles errores.
  const [apiError, setApiError] = useState<string | null>(null)
  const [databaseError, setDatabaseError] = useState<string | null>(null)

  // Controlamos por separado los estados de carga.
  const [apiLoading, setApiLoading] = useState(false)
  const [databaseLoading, setDatabaseLoading] = useState(false)

  // Comprobamos la conexión con Express.
  async function checkApiConnection() {
    setApiLoading(true)
    setApiResult(null)
    setApiError(null)

    try {
      const data = await getApiHealth()
      setApiResult(data)
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Error desconocido',
      )
    } finally {
      setApiLoading(false)
    }
  }

  // Comprobamos la conexión entre Express y PostgreSQL.
  async function checkDatabaseConnection() {
    setDatabaseLoading(true)
    setDatabaseResult(null)
    setDatabaseError(null)

    try {
      const data = await getApiDatabaseHealth()
      setDatabaseResult(data)
    } catch (err) {
      setDatabaseError(
        err instanceof Error ? err.message : 'Error desconocido',
      )
    } finally {
      setDatabaseLoading(false)
    }
  }

  return (
    <section className="m-6 space-y-6">

      {/* Título de la página */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Estado de las conexiones
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Comprobación de React, Express y PostgreSQL.
        </p>
      </div>

      {/* Comprobación de Express */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="mb-3 text-lg font-semibold text-gray-800">
          Backend - Express
        </h2>

        <p className="mb-4 text-sm text-gray-500">
          Comprueba que React puede comunicarse con nuestra API.
        </p>

        <button
          type="button"
          onClick={checkApiConnection}
          disabled={apiLoading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {apiLoading ? 'Comprobando...' : 'Comprobar Express'}
        </button>

        {apiResult && (
          <div className="mt-4 rounded-lg bg-green-50 p-4 text-green-800">
            <p className="font-semibold">Conexión correcta</p>
            <p>Estado: {apiResult.status}</p>
            <p>Mensaje: {apiResult.message}</p>
          </div>
        )}

        {apiError && (
          <div className="mt-4 rounded-lg bg-red-50 p-4 text-red-800">
            <p className="font-semibold">Error de conexión</p>
            <p>{apiError}</p>
          </div>
        )}
      </div>

      {/* Comprobación de PostgreSQL */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="mb-3 text-lg font-semibold text-gray-800">
          Base de datos - PostgreSQL
        </h2>

        <p className="mb-4 text-sm text-gray-500">
          Comprueba que Express puede consultar nuestra base de datos.
        </p>

        <button
          type="button"
          onClick={checkDatabaseConnection}
          disabled={databaseLoading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {databaseLoading ? 'Comprobando...' : 'Comprobar PostgreSQL'}
        </button>

        {databaseResult && (
          <div className="mt-4 rounded-lg bg-green-50 p-4 text-green-800">
            <p className="font-semibold">Conexión correcta</p>
            <p>Estado: {databaseResult.status}</p>
            <p>Base de datos: {databaseResult.database}</p>
            <p>Mensaje: {databaseResult.message}</p>
          </div>
        )}

        {databaseError && (
          <div className="mt-4 rounded-lg bg-red-50 p-4 text-red-800">
            <p className="font-semibold">Error de conexión</p>
            <p>{databaseError}</p>
          </div>
        )}
      </div>

    </section>
  )
}
