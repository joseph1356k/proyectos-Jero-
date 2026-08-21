/**
 * EL ACTA — el tiquete de cierre.
 *
 * Es el artefacto físico de la apuesta: lo que el grupo publica cuando el pike
 * termina. Refleja las cuatro decisiones y dice quién paga.
 */
import { useEffect, useRef, useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { LINEAS_PLATA, derivar, penitenciaDe, pesos } from '../lib/pike.js'
import { Avatar, Boton, cx } from '../lib/ui.jsx'

export default function Acta({ pike, onCerrar }) {
  const d = derivar(pike)
  const { config } = pike
  const [copiado, setCopiado] = useState(false)
  const cajaRef = useRef(null)

  const penitencia = penitenciaDe(config.penitencia)
  const detallePenitencia =
    config.penitencia === 'libre' && config.penitenciaLibre?.trim()
      ? config.penitenciaLibre.trim()
      : penitencia.nombre + ' — ' + penitencia.linea

  useEffect(() => {
    cajaRef.current?.focus()
    const alTeclear = (e) => e.key === 'Escape' && onCerrar()
    document.addEventListener('keydown', alTeclear)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', alTeclear)
      document.body.style.overflow = ''
    }
  }, [onCerrar])

  const textoPlano = [
    'PIKE · ACTA DE CIERRE',
    config.nombre,
    d.formato.nombre + ' · ' + d.regla.nombre,
    '',
    ...d.ordenados.map(
      (j, i) => (j.caido ? 'x' : i + 1) + '. ' + j.nombre + ' — ' + j.valor + ' ' + d.formato.unidad,
    ),
    '',
    d.cooperativo
      ? d.hayCaidos
        ? 'Resultado: cayó el grupo entero.'
        : 'Resultado: el grupo cumplió.'
      : 'Gana: ' + (d.ganador?.nombre ?? '—') + ' · Paga: ' + (d.ultimo?.nombre ?? '—'),
    d.apuesta.penitencia ? 'Penitencia pendiente: ' + detallePenitencia : '',
    d.apuesta.plata ? LINEAS_PLATA[d.modoPlata](d) + ': ' + pesos(d.reparto) : '',
  ]
    .filter(Boolean)
    .join('\n')

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoPlano)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <div
      ref={cajaRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={'Acta del pike ' + config.nombre}
      className="entra fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/75 p-4 outline-none backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}
    >
      <div className="entra-escala w-full max-w-[420px]">
        <div className="acta-recorte relative overflow-hidden rounded-t-[22px] bg-surface-2">
          {/* Cabecera del tiquete */}
          <div className="flex items-center justify-between bg-accent px-5 py-3.5 text-bg">
            <span className="dato text-[0.625rem] font-semibold uppercase tracking-[0.22em]">
              Acta de cierre
            </span>
            <span className="dato text-[0.625rem] font-semibold">PIKE</span>
          </div>

          {/* El sello cae encima cuando se abre el acta. */}
          <span
            aria-hidden="true"
            className="sello dato pointer-events-none absolute right-4 top-16 rounded-md border-2 border-out/60 px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-out/70"
          >
            Cerrado
          </span>

          <div className="px-5 pb-2 pt-5">
            <h3 className="h-display text-2xl">{config.nombre || 'Pike sin nombre'}</h3>
            <p className="dato mt-1 text-[0.6875rem] text-muted">
              {d.formato.nombre} · {d.regla.nombre} · {d.duracion.nombre.toLowerCase()}
            </p>

            <div className="my-4 border-t border-dashed border-line-2" />

            <ul className="m-0 list-none space-y-1.5 p-0">
              {d.ordenados.map((j, i) => (
                <li key={j.id} className="entra flex items-center gap-2.5" style={{ '--i': i }}>
                  <span className="dato w-3.5 text-[0.6875rem] text-muted">{j.caido ? 'x' : i + 1}</span>
                  <Avatar nombre={j.nombre} color={j.color} caido={j.caido} tamano={24} />
                  <span
                    className={cx(
                      'flex-1 truncate text-sm',
                      j.caido ? 'text-muted line-through decoration-out/70' : 'text-ink',
                    )}
                  >
                    {j.nombre}
                  </span>
                  <span className={cx('dato text-sm tabular-nums', j.caido ? 'text-out' : 'text-ink')}>
                    {j.valor}
                  </span>
                </li>
              ))}
            </ul>

            <div className="my-4 border-t border-dashed border-line-2" />

            {d.cooperativo ? (
              <div className="rounded-2xl border border-line bg-bg px-4 py-3">
                <p className="eyebrow mb-1">Veredicto</p>
                <p className="h-display text-xl">
                  {d.hayCaidos ? 'Cayó el grupo entero' : 'El grupo cumplió'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-win/25 bg-win/[.07] px-3.5 py-3">
                  <p className="eyebrow mb-1 text-win">Gana</p>
                  <p className="truncate text-base font-semibold text-win">{d.ganador?.nombre ?? '—'}</p>
                  <p className="dato text-[0.625rem] text-muted">
                    {d.ganador?.valor} {d.formato.unidad}
                  </p>
                </div>
                <div className="rounded-2xl border border-out/25 bg-out/[.07] px-3.5 py-3">
                  <p className="eyebrow mb-1 text-out">Paga</p>
                  <p className="truncate text-base font-semibold text-out">{d.ultimo?.nombre ?? '—'}</p>
                  <p className="dato text-[0.625rem] text-muted">
                    {d.ultimo?.valor} {d.formato.unidad}
                  </p>
                </div>
              </div>
            )}

            {d.apuesta.penitencia && (
              <div className="mt-2 rounded-2xl border border-dashed border-accent/40 bg-accent-soft px-3.5 py-3">
                <p className="eyebrow mb-1 text-accent">Penitencia pendiente</p>
                <p className="text-sm text-ink">{detallePenitencia}</p>
              </div>
            )}

            {d.apuesta.plata && (
              <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-gold/[.06] px-3.5 py-3">
                <span className="dato max-w-[62%] text-[0.6875rem] leading-snug text-muted">
                  {LINEAS_PLATA[d.modoPlata](d)}
                </span>
                <span className="dato text-lg font-semibold tabular-nums text-gold">
                  {pesos(d.reparto)}
                </span>
              </div>
            )}

            <p className="dato mt-4 text-center text-[0.625rem] text-muted">
              Cerrado por Pike · nadie renegoció nada
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Boton onClick={copiar} className="flex-1">
            {copiado ? <Check size={16} /> : <Link2 size={16} />}
            {copiado ? 'Copiada' : 'Copiar para el grupo'}
          </Boton>
          <Boton variante="contorno" onClick={onCerrar}>
            Cerrar
          </Boton>
        </div>
      </div>
    </div>
  )
}
