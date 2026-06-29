import { useLocation } from 'react-router-dom'

export default function Footer() {
  const location = useLocation()
  const isAdmin = location.pathname === '/admin'

  if (isAdmin) return null

  return (
    <footer className="pie">
      <div className="contenedor">
        <p><em>Hecho con cariño</em> · Web de Cucho © 2026</p>
      </div>
    </footer>
  )
}
