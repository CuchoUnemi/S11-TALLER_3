import FormularioSuscripcion from '../components/FormularioSuscripcion'

export default function HomePage() {
  return (
    <>
      <article id="sobre" className="sobre">
        <span className="sobre__etiqueta">¿Qué es esto?</span>
        <h2 className="sobre__titulo">Historias, ideas y enlaces curados.</h2>
        <p className="sobre__texto">
          Web de Cucho es un espacio sin algoritmos ni notificaciones.
          Llega directo a tu correo con la frecuencia que tú elijas:
          diaria, semanal o mensual. Sin spam, sin enredos.
        </p>
      </article>

      <FormularioSuscripcion />
    </>
  )
}
