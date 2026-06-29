import { NavLink, useLocation } from 'react-router-dom'

export default function Header() {
  const location = useLocation()
  const isAdmin = location.pathname === '/admin'

  if (isAdmin) return null // El admin tiene su propio header

  return (
    <header className="encabezado">
      <div className="contenedor">
        <p className="encabezado__edicion">Edición Nº 12 · Mayo 2026</p>
        <h1 className="encabezado__titulo">
          Web de <em>Cucho</em>
        </h1>
        <p className="encabezado__subtitulo">
          Un boletín simple y directo, cada cierto tiempo en tu correo.
        </p>

        <nav className="navegacion">
          {/*
          <NavLink to="/">Inicio</NavLink>
          <NavLink to="/admin">Admin</NavLink>
          <NavLink to="/taller" style={{ color: '#2563eb', fontWeight: 'bold' }}>
            ⚡ Taller
          </NavLink>
          */}
          <NavLink to="/login" style={{ color: '#16a34a', fontWeight: 'bold' }}>
            🛡️ Login SPA
          </NavLink>
          <NavLink to="/dashboard" style={{ color: '#0284c7', fontWeight: 'bold' }}>
            📊 Dashboard Protegido
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
