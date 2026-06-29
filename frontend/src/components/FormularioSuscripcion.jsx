import { useState } from 'react'

export default function FormularioSuscripcion() {
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    clave: '',
    frecuencia: '',
    terminos: false
  })

  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState(null) // { type: 'exito'|'error', text }

  function correoValido(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    const val = type === 'checkbox' ? checked : value
    setFormData(prev => ({ ...prev, [name]: val }))

    // Validación en vivo
    const newErrors = { ...errors }
    if (name === 'nombre') {
      newErrors.nombre = value.trim().length < 3 ? 'El nombre debe tener al menos 3 caracteres.' : ''
    }
    if (name === 'correo') {
      newErrors.correo = !correoValido(value) ? 'Ingresa un correo válido (ejemplo@dominio.com).' : ''
    }
    if (name === 'clave') {
      newErrors.clave = value.length < 6 ? 'Debe tener al menos 6 caracteres.' : ''
    }
    setErrors(newErrors)
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const esValido =
      formData.nombre.trim().length >= 3 &&
      correoValido(formData.correo) &&
      formData.clave.length >= 6 &&
      formData.frecuencia &&
      formData.terminos

    if (!esValido) {
      setResult({ type: 'error', text: 'Revisa los campos: hay datos incompletos o incorrectos.' })
      return
    }

    setSending(true)
    setResult(null)

    try {
      const respuesta = await fetch('/api/suscriptores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await respuesta.json()

      if (data.error) {
        setResult({ type: 'error', text: 'Hubo un error: ' + data.error })
      } else {
        // Visualizar el token por consola
        console.log('=====================================================')
        console.log('🪙 TOKEN RECIBIDO DESDE NODEJS:', data.token)
        console.log('=====================================================')

        setResult({
          type: 'exito',
          text: `Gracias por suscribirte, ${formData.nombre}. Te enviaremos el boletín a ${formData.correo} (${formData.frecuencia}).`
        })
        setFormData({ nombre: '', correo: '', clave: '', frecuencia: '', terminos: false })
        setErrors({})
      }
    } catch {
      setResult({ type: 'error', text: 'Error de conexión con el servidor.' })
    } finally {
      setSending(false)
    }
  }

  // SVGs
  const ojoAbierto = (
    <>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </>
  )

  const ojoTachado = (
    <>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </>
  )

  return (
    <section id="suscripcion" className="suscripcion">
      <div className="suscripcion__cabecera">
        <h2>Suscríbete</h2>
        <p>Completa el formulario y te enviamos la próxima edición.</p>
      </div>

      <form className="formulario" onSubmit={handleSubmit} noValidate>

        <div className="campo">
          <label htmlFor="nombre">Nombre</label>
          <input
            type="text" id="nombre" name="nombre"
            placeholder="Tu nombre"
            required minLength={3}
            value={formData.nombre}
            onChange={handleChange}
            className={errors.nombre ? 'invalido' : ''}
          />
          <small className="campo__error">{errors.nombre || ''}</small>
        </div>

        <div className="campo">
          <label htmlFor="correo">Correo electrónico</label>
          <input
            type="email" id="correo" name="correo"
            placeholder="tucorreo@ejemplo.com"
            required
            value={formData.correo}
            onChange={handleChange}
            className={errors.correo ? 'invalido' : ''}
          />
          <small className="campo__error">{errors.correo || ''}</small>
        </div>

        <div className="campo">
          <label htmlFor="clave">Contraseña</label>
          <div className="campo__clave">
            <input
              type={showPassword ? 'text' : 'password'}
              id="clave" name="clave"
              placeholder="Mínimo 6 caracteres"
              required minLength={6}
              value={formData.clave}
              onChange={handleChange}
              className={errors.clave ? 'invalido' : ''}
            />
            <button
              type="button"
              className="boton-ojo"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              <svg width="20" height="20" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                {showPassword ? ojoTachado : ojoAbierto}
              </svg>
            </button>
          </div>
          <small className="campo__error">{errors.clave || ''}</small>
        </div>

        <fieldset className="campo">
          <legend>¿Con qué frecuencia?</legend>
          <div className="opciones">
            {['diaria', 'semanal', 'mensual'].map(f => (
              <label className="opcion" key={f}>
                <input
                  type="radio" name="frecuencia" value={f}
                  checked={formData.frecuencia === f}
                  onChange={handleChange}
                  required
                />
                <span>{f.charAt(0).toUpperCase() + f.slice(1)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="terminos">
          <input
            type="checkbox" name="terminos"
            checked={formData.terminos}
            onChange={handleChange}
            required
          />
          <span>Acepto recibir correos y los términos del servicio.</span>
        </label>

        <button type="submit" className="boton-enviar" disabled={sending}>
          <span>{sending ? 'Enviando...' : 'Suscribirme'}</span>
        </button>

        {result && (
          <div className={`mensaje ${result.type}`} role="status">
            {result.text}
          </div>
        )}
      </form>
    </section>
  )
}
