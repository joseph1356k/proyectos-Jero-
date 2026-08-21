/**
 * PIKE
 *
 * Tres pantallas y una puerta entre ellas:
 *
 *   landing  →  entrada  →  consola
 *   (vender)    (nombre)    (usar el producto)
 *
 * Sin rutas ni backend: la vista es estado, como todo lo demás en el demo.
 */
import { useCallback, useEffect, useState } from 'react'
import Landing from './landing/Landing.jsx'
import Entrada from './app/Entrada.jsx'
import Consola from './app/Consola.jsx'

export default function App() {
  const [vista, setVista] = useState('landing')
  const [usuario, setUsuario] = useState(null)

  // Cada cambio de pantalla empieza arriba.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [vista])

  const entrar = useCallback((nombre) => {
    setUsuario(nombre)
    setVista('consola')
  }, [])

  const salir = useCallback(() => {
    setUsuario(null)
    setVista('landing')
  }, [])

  return (
    <div key={vista} className="entra">
      {vista === 'landing' && <Landing onEntrar={() => setVista('entrada')} />}
      {vista === 'entrada' && <Entrada onEntrar={entrar} onVolver={() => setVista('landing')} />}
      {vista === 'consola' && <Consola usuario={usuario} onSalir={salir} />}
    </div>
  )
}
