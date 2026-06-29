import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function LoginPage() {
  const navigate = useNavigate()
  
  // Modo de visualización: 'login' o 'registro'
  const [modo, setModo] = useState('login')

  // Estado para capturar los datos del formulario de Login
  const [credenciales, setCredenciales] = useState({
    email: '',
    password: ''
  })

  // Estado para capturar los datos del formulario de Registro
  const [registro, setRegistro] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'Desarrollador Full-Stack'
  })

  // Estado para manejo de interfaz (carga y mensajes de error)
  const [cargando, setCargando] = useState(false)
  const [errorServidor, setErrorServidor] = useState(null)

  // Cambiar entre pestañas Login / Registro
  function cambiarModo(nuevoModo) {
    setModo(nuevoModo)
    setErrorServidor(null)
  }

  // Manejar cambios en Login
  function handleLoginChange(e) {
    const { name, value } = e.target
    setCredenciales(prev => ({ ...prev, [name]: value }))
    if (errorServidor) setErrorServidor(null)
  }

  // Manejar cambios en Registro
  function handleRegistroChange(e) {
    const { name, value } = e.target
    setRegistro(prev => ({ ...prev, [name]: value }))
    if (errorServidor) setErrorServidor(null)
  }

  // Enviar formulario de Login (POST /api/auth/login)
  async function handleLoginSubmit(e) {
    e.preventDefault()
    setCargando(true)
    setErrorServidor(null)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credenciales)
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error desconocido al intentar iniciar sesión.')

      localStorage.setItem('jwt_token', data.token)
      if (data.usuario) localStorage.setItem('user_info', JSON.stringify(data.usuario))

      console.clear()
      console.log('=====================================================')
      console.log('%c🪙 TOKEN JWT RECIBIDO EN SPA:', 'color: #22c55e; font-size: 14px; font-weight: bold;', data.token)
      console.log('=====================================================')

      navigate('/dashboard')
    } catch (error) {
      setErrorServidor(error.message)
    } finally {
      setCargando(false)
    }
  }

  // Enviar formulario de Registro (POST /api/auth/register)
  async function handleRegistroSubmit(e) {
    e.preventDefault()
    setCargando(true)
    setErrorServidor(null)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registro)
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error al intentar crear la cuenta.')

      localStorage.setItem('jwt_token', data.token)
      if (data.usuario) localStorage.setItem('user_info', JSON.stringify(data.usuario))

      console.clear()
      console.log('=====================================================')
      console.log('%c🪙 TOKEN JWT GENERADO AL REGISTRAR:', 'color: #22c55e; font-size: 14px; font-weight: bold;', data.token)
      console.log('=====================================================')

      navigate('/dashboard')
    } catch (error) {
      setErrorServidor(error.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <section className="suscripcion" style={{ maxWidth: 500, margin: '50px auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '32px 24px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}>
      {/* Título y Logo del Sistema */}
      <div className="suscripcion__cabecera" style={{ textAlign: 'center', marginBottom: 20, borderBottom: 'none' }}>
        <div style={{ width: 56, height: 56, background: '#eff6ff', color: '#2563eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '1.6rem', fontWeight: 'bold' }}>
          🛡️
        </div>
        <h2 style={{ fontSize: '1.75rem', color: '#1e293b', marginBottom: 8 }}>Acceso al Sistema</h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Selecciona si deseas entrar o crear una cuenta nueva.</p>
      </div>

      {/* Pestañas de Navegación */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '2px solid #e2e8f0', paddingBottom: 12 }}>
        <button
          type="button"
          onClick={() => cambiarModo('login')}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: 8,
            border: 'none',
            fontWeight: 600,
            cursor: 'pointer',
            background: modo === 'login' ? '#2563eb' : '#f1f5f9',
            color: modo === 'login' ? '#ffffff' : '#64748b',
            transition: 'all 0.2s'
          }}
        >
          🔑 Iniciar Sesión
        </button>
        <button
          type="button"
          onClick={() => cambiarModo('registro')}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: 8,
            border: 'none',
            fontWeight: 600,
            cursor: 'pointer',
            background: modo === 'registro' ? '#16a34a' : '#f1f5f9',
            color: modo === 'registro' ? '#ffffff' : '#64748b',
            transition: 'all 0.2s'
          }}
        >
          ✨ Crear Nueva Cuenta
        </button>
      </div>

      {/* Contenedor dinámico de error */}
      {errorServidor && (
        <div className="mensaje error" style={{ marginBottom: 20, padding: '12px 16px', background: '#fef2f2', borderLeft: '4px solid #ef4444', color: '#b91c1c', borderRadius: 6, fontSize: '0.9rem' }}>
          ⚠️ <strong>Error de Autenticación:</strong><br />
          {errorServidor}
        </div>
      )}

      {/* VISTA 1: FORMULARIO DE LOGIN */}
      {modo === 'login' && (
        <form className="formulario" onSubmit={handleLoginSubmit}>
          <div style={{ marginBottom: 16, padding: 8, background: '#f8fafc', borderRadius: 8, fontSize: '0.8rem', color: '#475569', border: '1px dashed #cbd5e1', textAlign: 'center' }}>
            💡 <strong>Prueba rápida:</strong> <code>admin@sistema.com</code> / <code>password123</code>
          </div>

          <div className="campo" style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: 6, fontSize: '0.9rem' }}>
              Correo Electrónico (Email)
            </label>
            <input
              type="email"
              name="email"
              value={credenciales.email}
              onChange={handleLoginChange}
              required
              placeholder="admin@sistema.com"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '1rem' }}
            />
          </div>

          <div className="campo" style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: 6, fontSize: '0.9rem' }}>
              Contraseña (Password)
            </label>
            <input
              type="password"
              name="password"
              value={credenciales.password}
              onChange={handleLoginChange}
              required
              placeholder="••••••••"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '1rem' }}
            />
          </div>

          <button
            type="submit"
            className="boton-enviar"
            disabled={cargando}
            style={{ width: '100%', padding: '14px', background: '#2563eb', color: '#ffffff', fontWeight: 600, fontSize: '1.05rem', borderRadius: 8, border: 'none', cursor: cargando ? 'not-allowed' : 'pointer' }}
          >
            <span>{cargando ? '🔄 Verificando...' : '🚀 Entrar al Dashboard'}</span>
          </button>
        </form>
      )}

      {/* VISTA 2: FORMULARIO DE REGISTRO */}
      {modo === 'registro' && (
        <form className="formulario" onSubmit={handleRegistroSubmit}>
          <div className="campo" style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: 6, fontSize: '0.9rem' }}>
              Nombre Completo
            </label>
            <input
              type="text"
              name="nombre"
              value={registro.nombre}
              onChange={handleRegistroChange}
              required
              placeholder="Tu Nombre"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '1rem' }}
            />
          </div>

          <div className="campo" style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: 6, fontSize: '0.9rem' }}>
              Correo Electrónico (Email)
            </label>
            <input
              type="email"
              name="email"
              value={registro.email}
              onChange={handleRegistroChange}
              required
              placeholder="usuario@correo.com"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '1rem' }}
            />
          </div>

          <div className="campo" style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: 6, fontSize: '0.9rem' }}>
              Crea una Contraseña (Password)
            </label>
            <input
              type="password"
              name="password"
              value={registro.password}
              onChange={handleRegistroChange}
              required
              placeholder="Mínimo 6 caracteres"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '1rem' }}
            />
          </div>

          <div className="campo" style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: 6, fontSize: '0.9rem' }}>
              Rol o Puesto
            </label>
            <input
              type="text"
              name="rol"
              value={registro.rol}
              onChange={handleRegistroChange}
              required
              placeholder="Ej. Frontend Dev, Arquitecto, Estudiante"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '1rem' }}
            />
          </div>

          <button
            type="submit"
            className="boton-enviar"
            disabled={cargando}
            style={{ width: '100%', padding: '14px', background: '#16a34a', color: '#ffffff', fontWeight: 600, fontSize: '1.05rem', borderRadius: 8, border: 'none', cursor: cargando ? 'not-allowed' : 'pointer' }}
          >
            <span>{cargando ? '🔄 Guardando en MongoDB...' : '✨ Registrarme y Entrar'}</span>
          </button>
        </form>
      )}
    </section>
  )
}
