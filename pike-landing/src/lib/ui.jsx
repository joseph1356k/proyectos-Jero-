/**
 * Primitivas compartidas: los ladrillos con los que están hechas la landing
 * y la consola. Todo el movimiento vive en las clases de index.css; aquí solo
 * se decide cuándo aplicarlo.
 */
import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'

export const cx = (...clases) => clases.filter(Boolean).join(' ')

export const reduccionDeMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ── hooks ─────────────────────────────────────────────────────── */

/** Aparición al hacer scroll: 12 px y opacidad, una sola vez. */
export function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const nodo = ref.current
    if (!nodo) return
    if (reduccionDeMovimiento()) {
      nodo.dataset.visible = 'true'
      return
    }
    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.dataset.visible = 'true'
            obs.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )
    obs.observe(nodo)
    return () => obs.disconnect()
  }, [])
  return ref
}

/** Contador que sube. Para la vaca y las cifras del tablero. */
export function useCountUp(valor, ms = 900) {
  const [n, setN] = useState(valor)
  const desde = useRef(valor)
  useEffect(() => {
    if (reduccionDeMovimiento()) {
      desde.current = valor
      setN(valor)
      return
    }
    const origen = desde.current
    if (origen === valor) return
    const inicio = performance.now()
    let raf
    const paso = (t) => {
      const p = Math.min(1, (t - inicio) / ms)
      const suave = 1 - Math.pow(1 - p, 3)
      setN(origen + (valor - origen) * suave)
      if (p < 1) raf = requestAnimationFrame(paso)
      else {
        desde.current = valor
        setN(valor)
      }
    }
    raf = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(raf)
  }, [valor, ms])
  return n
}

/** Devuelve true un instante cada vez que el valor cambia: para el golpecito. */
export function useGolpe(valor) {
  const [golpea, setGolpea] = useState(false)
  const previo = useRef(valor)
  useEffect(() => {
    if (previo.current === valor) return
    previo.current = valor
    setGolpea(true)
    const t = setTimeout(() => setGolpea(false), 430)
    return () => clearTimeout(t)
  }, [valor])
  return golpea
}

/**
 * Corre una secuencia de pasos con su propio texto. Es la carga honesta de la
 * app: dice qué está haciendo, no da vueltas en el vacío.
 */
export function useSecuencia(pasos, activa, alTerminar) {
  const [indice, setIndice] = useState(0)
  useEffect(() => {
    if (!activa) {
      setIndice(0)
      return
    }
    const rapido = reduccionDeMovimiento()
    let i = 0
    const tiempos = []
    const avanzar = () => {
      i += 1
      if (i < pasos.length) {
        setIndice(i)
        tiempos.push(setTimeout(avanzar, rapido ? 60 : pasos[i].ms))
      } else {
        alTerminar?.()
      }
    }
    setIndice(0)
    tiempos.push(setTimeout(avanzar, rapido ? 60 : pasos[0].ms))
    return () => tiempos.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activa])
  return indice
}

/* ── primitivas ────────────────────────────────────────────────── */

export function Eyebrow({ children, tono, className }) {
  return <p className={cx('eyebrow', tono === 'accent' && 'text-accent', className)}>{children}</p>
}

export function Boton({
  as: Etiqueta = 'button',
  variante = 'solido',
  tamano = 'md',
  cargando = false,
  className,
  children,
  ...props
}) {
  const tamanos = {
    xs: 'px-3 py-1.5 text-[0.8125rem]',
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5 text-[0.9375rem]',
    lg: 'px-7 py-3.5 text-base sm:text-lg',
  }
  const variantes = {
    solido:
      'bg-accent text-bg hover:bg-[#ff7038] shadow-[0_12px_34px_-14px_rgba(255,92,26,.9)] hover:shadow-[0_18px_40px_-14px_rgba(255,92,26,1)]',
    contorno: 'border border-line-2 text-ink hover:border-white/45 hover:bg-white/[.06]',
    fantasma: 'text-muted hover:text-ink hover:bg-white/[.06]',
    suave: 'bg-white/[.06] text-ink hover:bg-white/[.11]',
    peligro: 'border border-out/35 text-out hover:bg-out/10 hover:border-out/60',
  }
  return (
    <Etiqueta
      className={cx(
        'btn inline-flex items-center justify-center gap-2 rounded-full font-medium disabled:pointer-events-none disabled:opacity-40',
        tamanos[tamano],
        variantes[variante],
        className,
      )}
      {...props}
    >
      {cargando && <Loader2 size={16} className="girando" />}
      {children}
    </Etiqueta>
  )
}

/** Pastilla seleccionable: la unidad de decisión del armador. */
export function Pastilla({ activa, className, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={activa}
      className={cx(
        'rounded-full border px-3.5 py-1.5 text-sm transition duration-200 hover:-translate-y-0.5',
        activa
          ? 'border-accent bg-accent-soft text-ink'
          : 'border-line text-muted hover:border-line-2 hover:text-ink',
        className,
      )}
      {...props}
    />
  )
}

export function Tarjeta({ className, viva, children, ...props }) {
  return (
    <div
      className={cx(
        'rounded-[20px] border border-line bg-surface',
        viva && 'tarjeta-viva',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function Avatar({ nombre, color, caido, vos, tamano = 34 }) {
  return (
    <span
      aria-hidden="true"
      className="dato inline-grid shrink-0 place-items-center rounded-full font-semibold"
      style={{
        width: tamano,
        height: tamano,
        fontSize: tamano * 0.34,
        background: caido ? 'rgba(255,255,255,.05)' : color + '22',
        color: caido ? '#8A8A8F' : color,
        boxShadow: caido
          ? 'inset 0 0 0 1px rgba(255,255,255,.08)'
          : 'inset 0 0 0 ' + (vos ? '2px ' : '1px ') + color + (vos ? 'cc' : '44'),
      }}
    >
      {nombre.slice(0, 2).toUpperCase()}
    </span>
  )
}

export function Logo({ tamano = 'md', className }) {
  const alturas = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl' }
  const cajas = { sm: 'h-6 w-6 text-xs', md: 'h-7 w-7 text-sm', lg: 'h-9 w-9 text-lg' }
  return (
    <span
      className={cx(
        'h-display inline-flex items-center gap-2 tracking-tight',
        alturas[tamano],
        className,
      )}
    >
      <span className={cx('grid place-items-center rounded-[9px] bg-accent text-bg', cajas[tamano])}>
        <span className="h-display leading-none">P</span>
      </span>
      PIKE
    </span>
  )
}

/** Punto verde de «esto está corriendo ahora». */
export function PuntoVivo({ color = 'bg-win', className }) {
  return (
    <span className={cx('latido relative inline-flex h-2 w-2 text-win', className)}>
      <span className={cx('relative inline-flex h-2 w-2 rounded-full', color)} />
    </span>
  )
}
