import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function AdminPage() {
  const [suscriptores, setSuscriptores] = useState([])
  const [editando, setEditando] = useState(null) // objeto del suscriptor en edición
  const [formEdit, setFormEdit] = useState({
    nombre: '', correo: '', clave: '', frecuencia: ''
  })

  useEffect(() => {
    cargarSuscriptores()
  }, [])

  async function cargarSuscriptores() {
    try {
      const res = await fetch('/api/suscriptores')
      const data = await res.json()
      setSuscriptores(data)
    } catch (error) {
      console.error('Error al cargar suscriptores:', error)
    }
  }

  async function eliminar(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este suscriptor?')) return
    try {
      const res = await fetch(`/api/suscriptores/${id}`, { method: 'DELETE' })
      if (res.ok) cargarSuscriptores()
    } catch (error) {
      console.error(error)
    }
  }

  function abrirModal(sub) {
    setEditando(sub)
    setFormEdit({
      nombre: sub.nombre,
      correo: sub.correo,
      clave: sub.clave || '',
      frecuencia: sub.frecuencia
    })
  }

  function cerrarModal() {
    setEditando(null)
  }

  async function guardarEdicion(e) {
    e.preventDefault()
    try {
      const res = await fetch(`/api/suscriptores/${editando._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formEdit)
      })
      if (res.ok) {
        cerrarModal()
        cargarSuscriptores()
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Panel Administrativo</h1>
        <Link to="/">
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver a la web
        </Link>
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Suscriptor</th>
            <th>Correo Electrónico</th>
            <th>Frecuencia</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {suscriptores.length === 0 ? (
            <tr>
              <td colSpan="4">
                <div className="empty-state">
                  <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p>No hay suscriptores registrados aún.</p>
                </div>
              </td>
            </tr>
          ) : (
            suscriptores.map(sub => (
              <tr className="row-data" key={sub._id}>
                <td>
                  <div style={{ fontWeight: 600, color: '#111827' }}>{sub.nombre}</div>
                </td>
                <td style={{ color: '#4B5563' }}>{sub.correo}</td>
                <td>
                  <span className={`badge badge-${sub.frecuencia}`}>
                    {sub.frecuencia}
                  </span>
                </td>
                <td>
                  <div className="actions">
                    <button className="btn btn-edit" onClick={() => abrirModal(sub)}>
                      Editar
                    </button>
                    <button className="btn btn-delete" onClick={() => eliminar(sub._id)}>
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Modal de Edición */}
      {editando && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && cerrarModal()}>
          <div className="modal">
            <h2>Editar Suscriptor</h2>
            <form onSubmit={guardarEdicion}>
              <div className="input-group">
                <label>Nombre Completo</label>
                <input
                  type="text"
                  value={formEdit.nombre}
                  onChange={e => setFormEdit({ ...formEdit, nombre: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label>Correo Electrónico</label>
                <input
                  type="email"
                  value={formEdit.correo}
                  onChange={e => setFormEdit({ ...formEdit, correo: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label>Clave</label>
                <input
                  type="text"
                  value={formEdit.clave}
                  onChange={e => setFormEdit({ ...formEdit, clave: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label>Frecuencia de Envío</label>
                <select
                  value={formEdit.frecuencia}
                  onChange={e => setFormEdit({ ...formEdit, frecuencia: e.target.value })}
                  required
                >
                  <option value="diaria">Boletín Diario</option>
                  <option value="semanal">Boletín Semanal</option>
                  <option value="mensual">Boletín Mensual</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-cancel" onClick={cerrarModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-save">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
