import { useState } from 'react'

export default function TallerPage() {
  // Modo actual: 'registro' | 'login' | 'acceso'
  const [modo, setModo] = useState('registro')

  // Datos para Crear Cuenta
  const [formRegistro, setFormRegistro] = useState({
    nombre: '',
    correo: '',
    clave: '',
    frecuencia: 'semanal',
    terminos: false
  })

  // Datos para Iniciar Sesión
  const [formLogin, setFormLogin] = useState({
    correo: '',
    clave: ''
  })

  // Estado del procesamiento y sesión actual
  const [estado, setEstado] = useState({
    cargando: false,
    error: null
  })

  // Datos de sesión activa (Página de Acceso)
  const [sesion, setSesion] = useState({
    token: null,
    usuario: null
  })

  // Manejo de inputs del Registro
  function handleRegistroChange(e) {
    const { name, value, type, checked } = e.target
    setFormRegistro(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // Manejo de inputs del Login
  function handleLoginChange(e) {
    const { name, value } = e.target
    setFormLogin(prev => ({ ...prev, [name]: value }))
  }

  // Función común para consultar MongoDB usando el token
  async function consultarMongoConToken(tokenRecibido) {
    console.log('⏳ Consultando registro en MongoDB utilizando el token...')
    const respMongo = await fetch(`/api/suscriptores/buscar-por-token/${tokenRecibido}`)
    const consultaMongo = await respMongo.json()

    console.log('%c📊 REGISTRO RECUPERADO DE MONGODB MEDIANTE EL TOKEN:', 'color: #38bdf8; font-size: 14px; font-weight: bold;', consultaMongo)
    console.log('=====================================================')
    return consultaMongo.datos
  }

  // =====================================================================
  // ACCIÓN 1: CREAR CUENTA
  // =====================================================================
  async function handleRegistroSubmit(e) {
    e.preventDefault()
    setEstado({ cargando: true, error: null })

    try {
      const respuesta = await fetch('/api/suscriptores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formRegistro)
      })

      const data = await respuesta.json()
      if (!respuesta.ok) throw new Error(data.mensaje || 'Error al crear la cuenta')

      // REQUISITO 1: Visualizar el token por consola
      console.clear()
      console.log('=====================================================')
      console.log('%c🪙 TOKEN RECIBIDO (CREAR CUENTA):', 'color: #22c55e; font-size: 14px; font-weight: bold;', data.token)
      console.log('=====================================================')

      // REQUISITO 2: Consulta a MongoDB con el token
      const datosUsuario = await consultarMongoConToken(data.token)

      // Ir a la página de acceso
      setSesion({ token: data.token, usuario: datosUsuario || data.datos })
      setModo('acceso')
      setEstado({ cargando: false, error: null })
      setFormRegistro({ nombre: '', correo: '', clave: '', frecuencia: 'semanal', terminos: false })

    } catch (error) {
      console.error('❌ Error en registro:', error)
      setEstado({ cargando: false, error: error.message })
    }
  }

  // =====================================================================
  // ACCIÓN 2: INICIAR SESIÓN
  // =====================================================================
  async function handleLoginSubmit(e) {
    e.preventDefault()
    setEstado({ cargando: true, error: null })

    try {
      const respuesta = await fetch('/api/suscriptores/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formLogin)
      })

      const data = await respuesta.json()
      if (!respuesta.ok) throw new Error(data.error || 'Credenciales incorrectas')

      // REQUISITO 1: Visualizar el token por consola
      console.clear()
      console.log('=====================================================')
      console.log('%c🪙 TOKEN RECIBIDO (INICIO DE SESIÓN):', 'color: #22c55e; font-size: 14px; font-weight: bold;', data.token)
      console.log('=====================================================')

      // REQUISITO 2: Consulta a MongoDB con el token
      const datosUsuario = await consultarMongoConToken(data.token)

      // Ir a la página de acceso
      setSesion({ token: data.token, usuario: datosUsuario || data.datos })
      setModo('acceso')
      setEstado({ cargando: false, error: null })
      setFormLogin({ correo: '', clave: '' })

    } catch (error) {
      console.error('❌ Error en login:', error)
      setEstado({ cargando: false, error: error.message })
    }
  }

  // CERRAR SESIÓN
  function cerrarSesion() {
    setSesion({ token: null, usuario: null })
    setModo('login')
  }

  // =====================================================================
  // VISTA 3: PÁGINA DE ACCESO (PROTEGIDA)
  // =====================================================================
  if (modo === 'acceso' && sesion.token) {
    return (
      <section className="suscripcion" style={{ maxWidth: 650, margin: '40px auto', background: '#ffffff', border: '2px solid #22c55e' }}>
        <div className="suscripcion__cabecera" style={{ borderBottomColor: '#22c55e' }}>
          <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 12px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 'bold' }}>
            🔓 Sesión Activa / Página de Acceso
          </span>
          <h2 style={{ marginTop: 10 }}>¡Bienvenido/a, {sesion.usuario?.nombre}!</h2>
          <p>Has accedido correctamente. Tu token y datos de MongoDB están activos.</p>
        </div>

        <div style={{ padding: '10px 0' }}>
          <div style={{ background: '#f8fafc', padding: 16, borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 16 }}>
            <h4 style={{ color: '#334155', marginBottom: 8 }}>👤 Perfil del Usuario (MongoDB):</h4>
            <p><strong>Correo:</strong> {sesion.usuario?.correo}</p>
            <p><strong>Frecuencia:</strong> {sesion.usuario?.frecuencia}</p>
            <p><strong>ID Registro:</strong> <code>{sesion.usuario?._id}</code></p>
          </div>

          <div className="token-box" style={{ background: '#f0fdf4', border: '1px dashed #16a34a', padding: 14, borderRadius: 10 }}>
            <div style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: 'bold', marginBottom: 6 }}>
              🪙 Tu Token JWT Temporal (Firmado en NodeJS, Expira en 2h):
            </div>
            <code style={{ wordBreak: 'break-all', color: '#166534', fontWeight: 600 }}>{sesion.token}</code>
          </div>

          <div className="mongo-box" style={{ marginTop: 16, padding: 14, borderRadius: 10 }}>
            <div style={{ color: '#38bdf8', fontWeight: 'bold', marginBottom: 8 }}>
              📊 Objeto JSON recuperado por el EndPoint de consulta en MongoDB:
            </div>
            <pre style={{ margin: 0, fontSize: '0.8rem' }}>{JSON.stringify(sesion.usuario, null, 2)}</pre>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <button 
            onClick={() => consultarMongoConToken(sesion.token)} 
            className="boton-enviar" 
            style={{ flex: 1, background: '#0284c7' }}
          >
            🔄 Probar Consulta a MongoDB por Consola
          </button>

          <button 
            onClick={cerrarSesion} 
            className="boton-enviar" 
            style={{ flex: 1, background: '#ef4444' }}
          >
            🚪 Cerrar Sesión
          </button>
        </div>
      </section>
    )
  }

  // =====================================================================
  // VISTAS 1 Y 2: CREAR CUENTA / INICIAR SESIÓN
  // =====================================================================
  return (
    <section className="suscripcion" style={{ maxWidth: 550, margin: '40px auto' }}>
      {/* Botones para cambiar entre Crear Cuenta e Iniciar Sesión */}
      <div style={{ display: 'flex', borderBottom: '2px solid #e2e8f0', marginBottom: 24 }}>
        <button
          type="button"
          onClick={() => { setModo('registro'); setEstado({ cargando: false, error: null }); }}
          style={{
            flex: 1, padding: '12px', border: 'none', background: 'transparent', cursor: 'pointer',
            fontSize: '1.05rem', fontWeight: 600,
            color: modo === 'registro' ? '#b8553a' : '#64748b',
            borderBottom: modo === 'registro' ? '3px solid #b8553a' : '3px solid transparent'
          }}
        >
          📝 Crear Cuenta
        </button>
        <button
          type="button"
          onClick={() => { setModo('login'); setEstado({ cargando: false, error: null }); }}
          style={{
            flex: 1, padding: '12px', border: 'none', background: 'transparent', cursor: 'pointer',
            fontSize: '1.05rem', fontWeight: 600,
            color: modo === 'login' ? '#b8553a' : '#64748b',
            borderBottom: modo === 'login' ? '3px solid #b8553a' : '3px solid transparent'
          }}
        >
          🔑 Iniciar Sesión
        </button>
      </div>

      {estado.error && (
        <div className="mensaje error" style={{ marginBottom: 16, opacity: 1, maxHeight: 100, padding: 12 }}>
          ⚠️ <strong>Error:</strong> {estado.error}
        </div>
      )}

      {/* FORMULARIO 1: CREAR CUENTA */}
      {modo === 'registro' ? (
        <form className="formulario" onSubmit={handleRegistroSubmit}>
          <div className="suscripcion__cabecera" style={{ marginBottom: 16, paddingBottom: 12 }}>
            <h2>Registro de Usuario</h2>
            <p>Crea tu cuenta para generar tu Token e ingresar a la página de acceso.</p>
          </div>

          <div className="campo">
            <label>Nombre completo:</label>
            <input type="text" name="nombre" value={formRegistro.nombre} onChange={handleRegistroChange} required minLength={3} placeholder="Ej. Cucho Unemi" />
          </div>

          <div className="campo">
            <label>Correo electrónico:</label>
            <input type="email" name="correo" value={formRegistro.correo} onChange={handleRegistroChange} required placeholder="tucorreo@unemi.edu.ec" />
          </div>

          <div className="campo">
            <label>Contraseña:</label>
            <input type="password" name="clave" value={formRegistro.clave} onChange={handleRegistroChange} required minLength={6} placeholder="Mínimo 6 caracteres" />
          </div>

          <div className="campo">
            <label>Frecuencia preferida:</label>
            <select name="frecuencia" value={formRegistro.frecuencia} onChange={handleRegistroChange}>
              <option value="diaria">Diaria</option>
              <option value="semanal">Semanal</option>
              <option value="mensual">Mensual</option>
            </select>
          </div>

          <label className="terminos">
            <input type="checkbox" name="terminos" checked={formRegistro.terminos} onChange={handleRegistroChange} required />
            <span>Acepto los términos para crear la cuenta y generar el Token</span>
          </label>

          <button type="submit" className="boton-enviar" disabled={estado.cargando}>
            <span>{estado.cargando ? 'Creando Cuenta y Consultando...' : 'Crear Cuenta y Acceder'}</span>
          </button>
        </form>
      ) : (
        /* FORMULARIO 2: INICIAR SESIÓN */
        <form className="formulario" onSubmit={handleLoginSubmit}>
          <div className="suscripcion__cabecera" style={{ marginBottom: 16, paddingBottom: 12 }}>
            <h2>Bienvenido de nuevo</h2>
            <p>Ingresa con tu correo y contraseña para recuperar tu Token desde MongoDB.</p>
          </div>

          <div className="campo">
            <label>Correo electrónico:</label>
            <input type="email" name="correo" value={formLogin.correo} onChange={handleLoginChange} required placeholder="tucorreo@unemi.edu.ec" />
          </div>

          <div className="campo">
            <label>Contraseña:</label>
            <input type="password" name="clave" value={formLogin.clave} onChange={handleLoginChange} required placeholder="Tu contraseña" />
          </div>

          <button type="submit" className="boton-enviar" disabled={estado.cargando} style={{ marginTop: 16 }}>
            <span>{estado.cargando ? 'Verificando en MongoDB...' : 'Iniciar Sesión y Acceder'}</span>
          </button>
        </form>
      )}
    </section>
  )
}
