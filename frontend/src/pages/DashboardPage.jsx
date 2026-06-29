import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function DashboardPage() {
  const navigate = useNavigate()

  // Estados del usuario y token
  const [datosProtegidos, setDatosProtegidos] = useState(null)
  const [tokenGuardado, setTokenGuardado] = useState('')
  const [cargando, setCargando] = useState(true)
  const [errorToken, setErrorToken] = useState(null)

  // Estados del CRUD Protegido
  const [listaCrud, setListaCrud] = useState([])
  const [formCrud, setFormCrud] = useState({ nombre: '', correo: '', frecuencia: 'semanal' })
  const [cargandoCrud, setCargandoCrud] = useState(false)
  const [editandoId, setEditandoId] = useState(null)

  useEffect(() => {
    verificarAccesoProtegido()
  }, [])

  // 1. Verificar acceso con GET /api/auth/protected y cargar el CRUD
  async function verificarAccesoProtegido() {
    const token = localStorage.getItem('jwt_token')
    if (!token) {
      return cerrarSesionYRedirigir()
    }

    setTokenGuardado(token)

    // Mostrar en consola como pide el requerimiento
    console.log('%c🪙 TOKEN BEARER ACTIVO EN DASHBOARD:', 'color: #22c55e; font-size: 14px; font-weight: bold;', token)

    try {
      const res = await fetch('/api/auth/protected', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Sesión expirada o token inválido.')

      setDatosProtegidos(data)
      // Cargar lista del CRUD protegido
      await cargarListaCrud(token)

    } catch (error) {
      console.error('Error de acceso al Dashboard:', error)
      setErrorToken(error.message)
      setTimeout(cerrarSesionYRedirigir, 2500)
    } finally {
      setCargando(false)
    }
  }

  // 2. Cargar Lista CRUD (GET /api/auth/crud/suscriptores)
  async function cargarListaCrud(tokenParam) {
    const token = tokenParam || tokenGuardado || localStorage.getItem('jwt_token')
    try {
      const res = await fetch('/api/auth/crud/suscriptores', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setListaCrud(data)
      }
    } catch (err) {
      console.error('Error al cargar lista CRUD:', err)
    }
  }

  // 3. Crear o Actualizar Registro en el CRUD
  async function handleCrudSubmit(e) {
    e.preventDefault()
    setCargandoCrud(true)
    const token = localStorage.getItem('jwt_token')

    try {
      const url = editandoId ? `/api/auth/crud/suscriptores/${editandoId}` : '/api/auth/crud/suscriptores'
      const metodo = editandoId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formCrud)
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error en operación CRUD')

      alert(data.mensaje || '¡Operación exitosa!')
      setFormCrud({ nombre: '', correo: '', frecuencia: 'semanal' })
      setEditandoId(null)
      await cargarListaCrud(token)
    } catch (error) {
      alert('❌ Error: ' + error.message)
    } finally {
      setCargandoCrud(false)
    }
  }

  // Preparar edición
  function iniciarEdicion(item) {
    setEditandoId(item._id)
    setFormCrud({ nombre: item.nombre, correo: item.correo, frecuencia: item.frecuencia })
  }

  // Cancelar edición
  function cancelarEdicion() {
    setEditandoId(null)
    setFormCrud({ nombre: '', correo: '', frecuencia: 'semanal' })
  }

  // 4. Eliminar Registro en el CRUD
  async function handleEliminar(id) {
    if (!confirm('¿Estás seguro de eliminar este registro del sistema protegido?')) return
    const token = localStorage.getItem('jwt_token')

    try {
      const res = await fetch(`/api/auth/crud/suscriptores/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        await cargarListaCrud(token)
      } else {
        const data = await res.json()
        alert('❌ ' + (data.error || 'No se pudo eliminar'))
      }
    } catch (err) {
      alert('❌ Error al eliminar: ' + err.message)
    }
  }

  // Función para cerrar sesión
  function cerrarSesionYRedirigir() {
    localStorage.removeItem('jwt_token')
    localStorage.removeItem('user_info')
    navigate('/login')
  }

  if (cargando) {
    return <div style={{ textAlign: 'center', margin: '100px auto', fontSize: '1.2rem', color: '#64748b' }}>🔄 Verificando Bearer Token y cargando Dashboard Protegido...</div>
  }

  if (errorToken) {
    return (
      <div style={{ maxWidth: 500, margin: '80px auto', padding: 24, background: '#fef2f2', border: '2px solid #ef4444', borderRadius: 12, textAlign: 'center' }}>
        <h3 style={{ color: '#b91c1c', marginBottom: 12 }}>🔒 Acceso Restringido</h3>
        <p style={{ color: '#7f1d1d', marginBottom: 16 }}>{errorToken}</p>
        <p style={{ fontSize: '0.9rem', color: '#991b1b' }}>Redirigiendo a Inicio de Sesión...</p>
      </div>
    )
  }

  const esAdmin = datosProtegidos?.datosUsuarioAutenticado?.email === 'admin@sistema.com'

  return (
    <section className="suscripcion" style={{ maxWidth: 850, margin: '30px auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '32px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)' }}>
      {/* Cabecera del Dashboard */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #f1f5f9', paddingBottom: 20, marginBottom: 24 }}>
        <div>
          <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 12px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 'bold' }}>
            🛡️ Bearer Token Verificado
          </span>
          <h1 style={{ fontSize: '1.8rem', color: '#0f172a', margin: '10px 0 4px' }}>Panel Principal (Dashboard)</h1>
          <p style={{ color: '#64748b', margin: 0 }}>Bienvenido al área protegida del sistema full-stack.</p>
        </div>

        <button
          onClick={cerrarSesionYRedirigir}
          style={{ padding: '10px 18px', background: '#ef4444', color: '#ffffff', fontWeight: 600, borderRadius: 8, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <span>🚪 Cerrar Sesión</span>
        </button>
      </div>

      {/* REQUISITO: MOSTRAR EL TOKEN EN PANTALLA Y EN CONSOLA */}
      <div style={{ background: '#f0fdf4', border: '2px dashed #22c55e', padding: 16, borderRadius: 12, marginBottom: 24 }}>
        <div style={{ fontSize: '0.9rem', color: '#166534', fontWeight: 'bold', marginBottom: 6 }}>
          🪙 Tu Token JWT Bearer (También se muestra en la Consola F12):
        </div>
        <code style={{ display: 'block', wordBreak: 'break-all', color: '#15803d', fontWeight: 600, fontSize: '0.85rem', background: '#ffffff', padding: 10, borderRadius: 6, border: '1px solid #bbf7d0' }}>
          {tokenGuardado}
        </code>
      </div>

      {/* Datos del Usuario */}
      {datosProtegidos && (
        <div style={{ background: '#f8fafc', padding: 16, borderRadius: 12, border: '1px solid #cbd5e1', marginBottom: 30 }}>
          <h4 style={{ color: '#1e293b', margin: '0 0 8px' }}>👤 Usuario Autenticado: <strong>{datosProtegidos.datosUsuarioAutenticado?.nombre}</strong> ({datosProtegidos.datosUsuarioAutenticado?.rol})</h4>
          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Email: {datosProtegidos.datosUsuarioAutenticado?.email}</span>
        </div>
      )}

      {/* SECCIÓN CRUD PROTEGIDO */}
      <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: 24 }}>
        <h2 style={{ fontSize: '1.4rem', color: '#1e293b', marginBottom: 16 }}>⚡ Módulo CRUD Protegido por Bearer Token</h2>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 20 }}>
          Todas las operaciones a continuación envían tu Token JWT en el encabezado <code>Authorization: Bearer &lt;token&gt;</code> hacia la base de datos MongoDB.
        </p>

        {/* Formulario CRUD o Aviso de Modo Edición */}
        {!esAdmin && !editandoId ? (
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: 16, borderRadius: 12, marginBottom: 24, color: '#1e40af', fontSize: '0.9rem' }}>
            ℹ️ <strong>Modo Edición de Perfil:</strong> Como usuario SPA, no puedes crear nuevas cuentas desde este panel. Haz clic en el botón <strong>✏️ Editar</strong> en tu fila de abajo para modificar tus datos personales.
          </div>
        ) : (
          <form onSubmit={handleCrudSubmit} style={{ background: '#f1f5f9', padding: 20, borderRadius: 12, marginBottom: 24, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 12, alignItems: 'end' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Nombre Completo</label>
              <input
                type="text"
                required
                placeholder="Ej. Ana Pérez"
                value={formCrud.nombre}
                onChange={e => setFormCrud({ ...formCrud, nombre: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Correo Electrónico</label>
              <input
                type="email"
                required
                disabled={!!editandoId}
                placeholder="ana@correo.com"
                value={formCrud.correo}
                onChange={e => setFormCrud({ ...formCrud, correo: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid #cbd5e1', background: editandoId ? '#e2e8f0' : '#ffffff' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Frecuencia / Rol</label>
              <select
                value={formCrud.frecuencia}
                onChange={e => setFormCrud({ ...formCrud, frecuencia: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff' }}
              >
                <option value="semanal">Semanal</option>
                <option value="diaria">Diaria</option>
                <option value="mensual">Mensual</option>
                {esAdmin && <option value="Administrador">Administrador</option>}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="submit"
                disabled={cargandoCrud}
                style={{ padding: '10px 16px', background: editandoId ? '#0284c7' : '#16a34a', color: 'white', fontWeight: 600, borderRadius: 6, border: 'none', cursor: 'pointer' }}
              >
                {editandoId ? '✏️ Actualizar' : '➕ Crear'}
              </button>
              {editandoId && (
                <button
                  type="button"
                  onClick={cancelarEdicion}
                  style={{ padding: '10px', background: '#64748b', color: 'white', borderRadius: 6, border: 'none', cursor: 'pointer' }}
                >
                  ❌
                </button>
              )}
            </div>
          </form>
        )}

        {/* Tabla CRUD */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1', color: '#334155' }}>
                <th style={{ padding: 12 }}>Nombre</th>
                <th style={{ padding: 12 }}>Correo</th>
                <th style={{ padding: 12 }}>Frecuencia/Rol</th>
                <th style={{ padding: 12 }}>ID MongoDB</th>
                <th style={{ padding: 12, textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {listaCrud.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: 20, textAlign: 'center', color: '#94a3b8' }}>No hay registros en MongoDB. ¡Crea el primero arriba!</td>
                </tr>
              ) : (
                listaCrud.map(item => (
                  <tr key={item._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: 12, fontWeight: 600, color: '#1e293b' }}>{item.nombre}</td>
                    <td style={{ padding: 12, color: '#475569' }}>{item.correo}</td>
                    <td style={{ padding: 12 }}>
                      <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: 12, fontSize: '0.8rem', fontWeight: 600 }}>
                        {item.frecuencia}
                      </span>
                    </td>
                    <td style={{ padding: 12 }}><code style={{ fontSize: '0.8rem', color: '#64748b' }}>{item._id}</code></td>
                    <td style={{ padding: 12, textAlign: 'center' }}>
                      <button
                        onClick={() => iniciarEdicion(item)}
                        style={{ marginRight: esAdmin ? 8 : 0, padding: '6px 10px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                      >
                        ✏️ Editar
                      </button>
                      {esAdmin && (
                        <button
                          onClick={() => handleEliminar(item._id)}
                          style={{ padding: '6px 10px', background: '#ef4444', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                        >
                          🗑️ Borrar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
