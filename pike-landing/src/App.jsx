import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Flame,
  Gavel,
  Link2,
  Menu,
  Plus,
  RotateCcw,
  ScrollText,
  Swords,
  Timer,
  Trophy,
  Users,
  X,
} from 'lucide-react'

/* ═══════════════════════════════════════════════════════════════════
   1 · EL MOTOR — datos
   Un pike se arma en cuatro decisiones. Todo lo demás sale de aquí.
   ═══════════════════════════════════════════════════════════════════ */

const FORMATOS = [
  {
    id: 'constancia',
    nombre: 'Constancia',
    linea: 'Sostener algo en el tiempo. El que primero lo rompe, cae.',
    ejemplo: 'Gimnasio 5 veces por semana, todo el mes',
    icono: Flame,
    metrica: 'racha',
    unidad: 'días',
    accion: 'Marcar el día',
    reglas: ['ultimo_en_pie'],
    cae: true,
    jugadores: 6,
  },
  {
    id: 'conteo',
    nombre: 'Conteo',
    linea: 'Se acumulan puntos en un periodo.',
    ejemplo: 'Quién mete más goles en el fútbol de los jueves',
    icono: Plus,
    metrica: 'puntos',
    unidad: 'pts',
    accion: 'Sumar punto',
    reglas: ['el_que_mas', 'el_que_menos', 'primero_en_llegar'],
    cae: false,
    jugadores: 6,
    campoLibre: '¿Qué se cuenta?',
    ejemploLibre: 'goles del fútbol de los jueves',
  },
  {
    id: 'duelo',
    nombre: 'Duelo',
    linea: 'Uno contra uno, directo.',
    ejemplo: 'Vos contra mí: quién estudia más horas esta semana',
    icono: Swords,
    metrica: 'puntos',
    unidad: 'pts',
    accion: 'Sumar punto',
    reglas: ['el_que_mas', 'el_que_menos', 'primero_en_llegar'],
    cae: false,
    jugadores: 2,
    campoLibre: '¿Qué se cuenta?',
    ejemploLibre: 'horas de estudio',
  },
  {
    id: 'equipo',
    nombre: 'En equipo',
    linea: 'Todos contra la meta. Si uno falla, pierden todos.',
    ejemplo: 'Que nadie llegue tarde a clase esta semana',
    icono: Users,
    metrica: 'racha',
    unidad: 'días',
    accion: 'Marcar el día',
    reglas: ['todos_o_ninguno'],
    cae: true,
    jugadores: 6,
  },
  {
    id: 'noche',
    nombre: 'Una noche',
    linea: 'Se abre y se cierra en horas. Marcador en vivo.',
    ejemplo: 'Lo que el grupo quiera contar esta noche',
    icono: Timer,
    metrica: 'puntos',
    unidad: 'pts',
    accion: 'Sumar punto',
    reglas: ['el_que_mas', 'el_que_menos', 'primero_en_llegar'],
    cae: false,
    jugadores: 6,
    campoLibre: '¿Qué se cuenta esta noche?',
    ejemploLibre: 'rondas, chistes malos, lo que sea',
  },
]

const REGLAS = {
  ultimo_en_pie: {
    nombre: 'Último en pie',
    linea: 'Van cayendo hasta que queda uno.',
    orden: 'desc',
    ganaEl: 'el último que quede vivo',
  },
  el_que_mas: {
    nombre: 'El que más',
    linea: 'Gana el puntaje más alto.',
    orden: 'desc',
    ganaEl: 'el puntaje más alto',
  },
  el_que_menos: {
    nombre: 'El que menos',
    linea: 'Se invierte: gana el más bajo.',
    orden: 'asc',
    ganaEl: 'el puntaje más bajo',
  },
  primero_en_llegar: {
    nombre: 'El primero en llegar a la meta',
    linea: 'Carrera hasta una cifra fija.',
    orden: 'desc',
    ganaEl: 'el primero que toque la meta',
  },
  todos_o_ninguno: {
    nombre: 'Todos o ninguno',
    linea: 'Cooperativo. No hay ganador individual.',
    orden: 'desc',
    ganaEl: 'el grupo entero, o nadie',
  },
}

const APUESTAS = [
  {
    id: 'penitencia',
    nombre: 'Penitencia',
    linea: 'Sin plata. El grupo vota qué le toca al que pierde.',
    paraQuien: 'La mayoría. La puerta de entrada.',
    plata: false,
    penitencia: true,
  },
  {
    id: 'vaca',
    nombre: 'Vaca',
    linea: 'Plata al inicio, mismo monto para todos. Queda congelada.',
    paraQuien: 'El grupo que se lo toma en serio.',
    plata: true,
    penitencia: false,
  },
  {
    id: 'vaca_mensual',
    nombre: 'Vaca mensual',
    linea: 'Cuota que se repone cada mes, para pikes largos.',
    paraQuien: 'Ligas que corren todo el semestre.',
    plata: true,
    penitencia: false,
    mensual: true,
  },
  {
    id: 'mixto',
    nombre: 'Mixto',
    linea: 'Vaca y penitencia. Pierdes la plata y además te toca.',
    paraQuien: 'El grupo pesado.',
    plata: true,
    penitencia: true,
  },
  {
    id: 'orgullo',
    nombre: 'Solo orgullo',
    linea: 'Nada más que el marcador y el acta.',
    paraQuien: 'El primer pike, el de prueba.',
    plata: false,
    penitencia: false,
  },
]

const PENITENCIAS = [
  { id: 'cuenta', nombre: 'La cuenta', linea: 'El que pierde invita a comer a todos.' },
  { id: 'chofer', nombre: 'El chofer', linea: 'Recoge y lleva a todos en el próximo plan.' },
  { id: 'foto', nombre: 'La foto', linea: 'Sube a tus historias la foto que elija el grupo.' },
  { id: 'regalo', nombre: 'El regalo', linea: 'Le compras algo al primero, con tope.' },
  { id: 'seca', nombre: 'Ley seca', linea: 'No sales el próximo fin de semana.' },
  { id: 'libre', nombre: 'La libre', linea: 'El grupo escribe la suya.', libre: true },
]

const DURACIONES = [
  { id: 'noche', nombre: 'Una noche', restan: 1, cierre: 'Cierra a las 2:00 a. m.' },
  { id: 'semana', nombre: 'Una semana', restan: 3 },
  { id: 'mes', nombre: 'Un mes', restan: 18 },
  { id: 'semestre', nombre: 'El semestre', restan: 74 },
]

const NOMBRES = ['Mateo', 'Camila', 'Samuel', 'Valeria', 'Tomás', 'Juanjo']
const COLORES = ['#FF5C1A', '#5B8DEF', '#34D07F', '#C468E8', '#F2C14E', '#F2637C']

/* Semillas del marcador: fijas, para que el demo siempre arranque igual. */
const SEMILLAS = { racha: [14, 14, 12, 11, 6, 4], puntos: [17, 14, 11, 9, 6, 3] }
const CAIDOS_INICIALES = [4, 5]

const MONTO_MIN = 10000
const MONTO_MAX = 200000
const MONTO_PASO = 5000

const PIKE_HERO = {
  nombre: 'Agosto sin excusas',
  formato: 'constancia',
  regla: 'ultimo_en_pie',
  apuesta: 'mixto',
  penitencia: 'cuenta',
  penitenciaLibre: '',
  queSeCuenta: '',
  monto: 50000,
  duracion: 'mes',
}

/* ═══════════════════════════════════════════════════════════════════
   2 · UTILIDADES
   ═══════════════════════════════════════════════════════════════════ */

const cx = (...clases) => clases.filter(Boolean).join(' ')

const pesos = (n) => '$' + Math.round(n).toLocaleString('es-CO')

const formatoDe = (id) => FORMATOS.find((f) => f.id === id) ?? FORMATOS[0]
const apuestaDe = (id) => APUESTAS.find((a) => a.id === id) ?? APUESTAS[0]
const penitenciaDe = (id) => PENITENCIAS.find((p) => p.id === id) ?? PENITENCIAS[0]
const duracionDe = (id) => DURACIONES.find((d) => d.id === id) ?? DURACIONES[2]

const reduccionDeMovimiento = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Aparición al hacer scroll: 12px y opacidad, nada más. */
function useReveal() {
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
function useCountUp(valor, ms = 900) {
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

/* ═══════════════════════════════════════════════════════════════════
   3 · PRIMITIVAS
   ═══════════════════════════════════════════════════════════════════ */

function Seccion({ id, className, anchoCompleto, children }) {
  const ref = useReveal()
  return (
    <section id={id} className={cx('px-5 sm:px-8', className)}>
      <div ref={ref} className={cx('reveal mx-auto w-full', !anchoCompleto && 'max-w-[1180px]')}>
        {children}
      </div>
    </section>
  )
}

function Eyebrow({ children, tono }) {
  return <p className={cx('eyebrow', tono === 'accent' && 'text-accent')}>{children}</p>
}

function Boton({ as: Etiqueta = 'button', variante = 'solido', tamano = 'md', className, ...props }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition duration-200 disabled:opacity-40 disabled:pointer-events-none'
  const tamanos = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5 text-[0.9375rem]',
    lg: 'px-7 py-3.5 text-base sm:text-lg',
  }
  const variantes = {
    solido:
      'bg-accent text-bg hover:bg-[#ff7038] active:scale-[.985] shadow-[0_12px_34px_-14px_rgba(255,92,26,.9)]',
    contorno: 'border border-line-2 text-ink hover:border-white/45 hover:bg-white/[.04]',
    fantasma: 'text-muted hover:text-ink hover:bg-white/[.05]',
    oscuro: 'bg-bg text-ink hover:bg-surface-2 border border-line',
  }
  return <Etiqueta className={cx(base, tamanos[tamano], variantes[variante], className)} {...props} />
}

/** Pastilla seleccionable: la unidad de decisión del armador. */
function Pastilla({ activa, className, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={activa}
      className={cx(
        'rounded-full border px-3.5 py-1.5 text-sm transition duration-200',
        activa
          ? 'border-accent bg-accent-soft text-ink'
          : 'border-line text-muted hover:border-line-2 hover:text-ink',
        className,
      )}
      {...props}
    />
  )
}

function Tarjeta({ className, children, ...props }) {
  return (
    <div className={cx('rounded-[20px] border border-line bg-surface', className)} {...props}>
      {children}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   4 · EL TABLERO — el árbitro hecho pantalla
   Todo lo que se ve aquí sale de las cuatro decisiones del armador.
   ═══════════════════════════════════════════════════════════════════ */

const ALTO_FILA = 62 // px. Fijo: un marcador no cambia de alto al reordenarse.

function jugadoresIniciales(config) {
  const formato = formatoDe(config.formato)
  const semilla = SEMILLAS[formato.metrica]
  return NOMBRES.slice(0, formato.jugadores).map((nombre, i) => ({
    id: nombre,
    nombre,
    color: COLORES[i],
    valor: semilla[i],
    caido: formato.cae && CAIDOS_INICIALES.includes(i) && formato.jugadores > 2,
    disputa: false,
  }))
}

/** Toda la lógica del pike en un solo sitio. */
function useTablero(config) {
  const formato = formatoDe(config.formato)
  const regla = REGLAS[config.regla] ?? REGLAS.el_que_mas
  const apuesta = apuestaDe(config.apuesta)
  const duracion = duracionDe(config.duracion)

  const [jugadores, setJugadores] = useState(() => jugadoresIniciales(config))
  const [registros, setRegistros] = useState([])

  // Cambió el pike: el marcador se rearma desde cero.
  const firma = [config.formato, config.regla].join('|')
  const firmaPrevia = useRef(firma)
  useEffect(() => {
    if (firmaPrevia.current === firma) return
    firmaPrevia.current = firma
    setJugadores(jugadoresIniciales(config))
    setRegistros([])
  }, [firma, config])

  const anotar = useCallback((texto, tono = 'normal') => {
    setRegistros((prev) => {
      // Cinco toques seguidos al mismo botón son una línea, no cinco.
      const ultimo = prev[0]
      if (ultimo && ultimo.texto === texto) {
        return [{ ...ultimo, veces: (ultimo.veces ?? 1) + 1 }, ...prev.slice(1)]
      }
      // El id sale del estado, no de un ref: así no se repite entre renders.
      return [{ id: (ultimo?.id ?? 0) + 1, texto, tono, veces: 1 }, ...prev].slice(0, 4)
    })
  }, [])

  const registrar = useCallback(
    (id) => {
      setJugadores((prev) =>
        prev.map((j) => (j.id === id && !j.caido ? { ...j, valor: j.valor + 1, disputa: false } : j)),
      )
      anotar(
        formato.metrica === 'racha'
          ? id + ' marcó el día'
          : id + ' sumó 1 ' + formato.unidad.replace('pts', 'punto'),
      )
    },
    [anotar, formato],
  )

  const tumbar = useCallback(
    (id) => {
      setJugadores((prev) => prev.map((j) => (j.id === id ? { ...j, caido: true, disputa: false } : j)))
      anotar(id + ' cayó. Queda fuera del pike.', 'out')
    },
    [anotar],
  )

  const revivir = useCallback(
    (id) => {
      setJugadores((prev) => prev.map((j) => (j.id === id ? { ...j, caido: false } : j)))
      anotar('El grupo votó: ' + id + ' vuelve al pike.', 'win')
    },
    [anotar],
  )

  const objetar = useCallback(
    (id) => {
      let abierta = false
      setJugadores((prev) =>
        prev.map((j) => {
          if (j.id !== id) return j
          abierta = !j.disputa
          return { ...j, disputa: !j.disputa }
        }),
      )
      anotar(
        abierta ? 'Objetaron el último registro de ' + id : 'Se retiró la objeción a ' + id,
        abierta ? 'aviso' : 'normal',
      )
    },
    [anotar],
  )

  const reiniciar = useCallback(() => {
    setJugadores(jugadoresIniciales(config))
    setRegistros([])
    anotar('Marcador reiniciado.', 'normal')
  }, [config, anotar])

  const ordenados = useMemo(() => {
    const signo = regla.orden === 'asc' ? 1 : -1
    return [...jugadores].sort((a, b) => {
      if (a.caido !== b.caido) return a.caido ? 1 : -1
      if (a.valor !== b.valor) return signo * (a.valor - b.valor)
      return NOMBRES.indexOf(a.id) - NOMBRES.indexOf(b.id)
    })
  }, [jugadores, regla.orden])

  const vivos = ordenados.filter((j) => !j.caido)
  const cooperativo = config.regla === 'todos_o_ninguno'
  const ganador = cooperativo ? null : (vivos[0] ?? ordenados[0])
  const ultimo = cooperativo ? null : (ordenados[ordenados.length - 1] ?? null)
  const vaca = apuesta.plata ? config.monto * jugadores.length : 0
  const hayCaidos = ordenados.some((j) => j.caido)

  /* Quién se lleva la plata depende del formato:
     - donde se cae, sobreviven y se reparten la de los caídos;
     - donde solo se cuenta, se la lleva el que gana;
     - si no cayó nadie, cada quien recupera lo suyo. */
  const modoPlata = !apuesta.plata
    ? 'ninguno'
    : formato.cae
      ? hayCaidos
        ? cooperativo
          ? 'devuelta'
          : 'reparto'
        : 'recupera'
      : 'ganador'
  const reparto =
    modoPlata === 'reparto'
      ? vaca / Math.max(1, vivos.length)
      : modoPlata === 'ganador'
        ? vaca
        : config.monto

  return {
    formato,
    regla,
    apuesta,
    duracion,
    jugadores,
    ordenados,
    vivos,
    cooperativo,
    ganador,
    ultimo,
    vaca,
    reparto,
    modoPlata,
    registros,
    registrar,
    tumbar,
    revivir,
    objetar,
    reiniciar,
  }
}

function Avatar({ nombre, color, caido, tamano = 34 }) {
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
        boxShadow: caido ? 'inset 0 0 0 1px rgba(255,255,255,.08)' : 'inset 0 0 0 1px ' + color + '44',
      }}
    >
      {nombre.slice(0, 2).toUpperCase()}
    </span>
  )
}

function FilaJugador({ jugador, posicion, indice, tablero, interactivo, compacta }) {
  const { formato, cooperativo, registrar, objetar, tumbar, revivir } = tablero
  const lider = indice === 0 && !jugador.caido && !cooperativo
  const valor = useCountUp(jugador.valor, 420)

  return (
    <li
      className="fila-tablero absolute inset-x-0"
      style={{ transform: 'translateY(' + posicion * ALTO_FILA + 'px)' }}
    >
      <div
        className={cx(
          'flex h-[54px] items-center gap-3 rounded-2xl border px-3 transition-colors duration-200',
          jugador.caido
            ? 'border-out/25 bg-out/[.06]'
            : lider
              ? 'border-win/30 bg-win/[.06]'
              : 'border-line bg-surface-2',
        )}
      >
        <span
          className={cx(
            'dato w-4 text-center text-xs',
            jugador.caido ? 'text-out/70' : lider ? 'text-win' : 'text-muted',
          )}
        >
          {jugador.caido ? '—' : indice + 1}
        </span>

        <Avatar nombre={jugador.nombre} color={jugador.color} caido={jugador.caido} tamano={compacta ? 30 : 34} />

        <div className="min-w-0 flex-1">
          <p
            className={cx(
              'truncate text-[0.9375rem] font-medium',
              jugador.caido ? 'text-muted line-through decoration-out/70' : 'text-ink',
            )}
          >
            {jugador.nombre}
          </p>
          <p className="dato truncate text-[0.6875rem] text-muted">
            {jugador.caido ? 'cayó' : jugador.disputa ? 'en disputa · 2 de 6 votos' : lider ? 'va ganando' : 'sigue vivo'}
          </p>
        </div>

        {jugador.disputa && !jugador.caido && (
          <span className="dato hidden rounded-full bg-gold/15 px-2 py-0.5 text-[0.625rem] text-gold sm:inline">
            OBJETADO
          </span>
        )}

        <span
          className={cx(
            'dato tabular-nums text-right text-lg font-semibold',
            jugador.caido ? 'text-out' : lider ? 'text-win' : 'text-ink',
          )}
        >
          {Math.round(valor)}
          <span className="ml-1 text-[0.625rem] font-normal text-muted">{formato.unidad}</span>
        </span>

        {interactivo && (
          <span className="flex items-center gap-1">
            {jugador.caido ? (
              <button
                type="button"
                onClick={() => revivir(jugador.id)}
                title={'El grupo libera a ' + jugador.nombre}
                className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-win/50 hover:text-win"
              >
                <RotateCcw size={14} />
                <span className="sr-only">Devolver a {jugador.nombre} al pike</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => objetar(jugador.id)}
                  title={'Objetar el registro de ' + jugador.nombre}
                  className={cx(
                    'hidden h-8 w-8 place-items-center rounded-full border transition sm:grid',
                    jugador.disputa
                      ? 'border-gold/50 text-gold'
                      : 'border-line text-muted hover:border-gold/50 hover:text-gold',
                  )}
                >
                  <Gavel size={14} />
                  <span className="sr-only">Objetar el registro de {jugador.nombre}</span>
                </button>
                {formato.cae && (
                  <button
                    type="button"
                    onClick={() => tumbar(jugador.id)}
                    title={jugador.nombre + ' falló'}
                    className="hidden h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-out/50 hover:text-out sm:grid"
                  >
                    <X size={14} />
                    <span className="sr-only">Marcar que {jugador.nombre} falló</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => registrar(jugador.id)}
                  title={formato.accion + ' de ' + jugador.nombre}
                  className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-accent hover:bg-accent-soft hover:text-accent"
                >
                  <Plus size={15} />
                  <span className="sr-only">
                    {formato.accion} de {jugador.nombre}
                  </span>
                </button>
              </>
            )}
          </span>
        )}
      </div>
    </li>
  )
}

function Tablero({ config, interactivo = false, compacta = false, onActa }) {
  const tablero = useTablero(config)
  const { formato, regla, apuesta, duracion, ordenados, vivos, cooperativo, vaca, registros } = tablero
  const vacaAnimada = useCountUp(vaca, 1100)
  const penitencia = penitenciaDe(config.penitencia)
  const textoPenitencia =
    config.penitencia === 'libre' && config.penitenciaLibre.trim()
      ? config.penitenciaLibre.trim()
      : penitencia.nombre

  return (
    <div className="rounded-[24px] border border-line bg-surface shadow-[0_40px_80px_-40px_rgba(0,0,0,.9)]">
      {/* Cabecera: el pike, tal como lo armaron. */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-win/70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-win" />
            </span>
            <span className="eyebrow">Pike en curso</span>
          </div>
          <h3 className="h-display truncate text-xl sm:text-2xl">{config.nombre || 'Pike sin nombre'}</h3>
          <p className="dato mt-1 truncate text-[0.6875rem] text-muted">
            {formato.nombre} · {regla.nombre}
            {config.queSeCuenta.trim() ? ' · se cuenta: ' + config.queSeCuenta.trim() : ''}
          </p>
        </div>
        <div className="text-right">
          <p className="dato text-2xl font-semibold tabular-nums sm:text-3xl">{duracion.restan}</p>
          <p className="dato text-[0.625rem] text-muted">
            {duracion.cierre ? 'noche' : duracion.restan === 1 ? 'día restante' : 'días restantes'}
          </p>
        </div>
      </div>

      {/* La vaca. Solo si hay plata de por medio. */}
      {apuesta.plata && (
        <div className="flex items-center justify-between gap-3 border-b border-line bg-gold/[.05] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-gold/15 text-gold">
              <Trophy size={14} />
            </span>
            <span className="dato text-[0.6875rem] text-muted">
              {apuesta.mensual ? 'Vaca del mes' : 'Vaca congelada'} · {ordenados.length} ×{' '}
              {pesos(config.monto)}
            </span>
          </div>
          <span className="dato text-lg font-semibold tabular-nums text-gold sm:text-xl">
            {pesos(vacaAnimada)}
          </span>
        </div>
      )}

      {/* El marcador. */}
      <div className="px-4 pt-4 sm:px-5">
        <div className="mb-2.5 flex items-baseline justify-between gap-3">
          <span className="dato text-[0.625rem] uppercase tracking-[0.14em] text-muted">
            {cooperativo
              ? 'El grupo entero, o nadie'
              : regla.orden === 'asc'
                ? 'De menor a mayor · gana el más bajo'
                : 'De mayor a menor · gana el más alto'}
          </span>
          <span className="dato text-[0.625rem] text-muted">
            {vivos.length}/{ordenados.length} vivos
          </span>
        </div>
        <ul
          className="relative list-none p-0"
          style={{ height: ordenados.length * ALTO_FILA - 8 }}
        >
          {ordenados.map((j, i) => (
            <FilaJugador
              key={j.id}
              jugador={j}
              posicion={i}
              indice={i}
              tablero={tablero}
              interactivo={interactivo}
              compacta={compacta}
            />
          ))}
        </ul>
      </div>

      {/* La penitencia firmada el día uno. */}
      {apuesta.penitencia && (
        <div className="mx-4 mt-1 flex items-center gap-2.5 rounded-2xl border border-dashed border-line-2 px-3.5 py-2.5 sm:mx-5">
          <ScrollText size={15} className="shrink-0 text-accent" />
          <p className="min-w-0 text-[0.8125rem] text-muted">
            <span className="text-ink">Penitencia firmada:</span>{' '}
            <span className="italic">{textoPenitencia}</span>
          </p>
        </div>
      )}

      {/* La libreta del árbitro: qué acaba de pasar. */}
      {interactivo && (
        <div className="mt-4 border-t border-line px-4 py-3 sm:px-5">
          <p className="eyebrow mb-2">Últimos registros</p>
          <ul className="m-0 list-none space-y-1 p-0" aria-live="polite">
            {registros.length === 0 && (
              <li className="dato text-[0.75rem] text-muted">
                Sin movimientos. Toca «{formato.accion}» y mira cómo se reordena.
              </li>
            )}
            {registros.map((r) => (
              <li
                key={r.id}
                className={cx(
                  'dato subir-punto truncate text-[0.75rem]',
                  r.tono === 'out' && 'text-out',
                  r.tono === 'win' && 'text-win',
                  r.tono === 'aviso' && 'text-gold',
                  r.tono === 'normal' && 'text-muted',
                )}
              >
                {r.texto}
                {r.veces > 1 && <span className="ml-1.5 text-muted">×{r.veces}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Acciones. */}
      {interactivo ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-4 sm:px-5">
          <Boton onClick={() => tablero.registrar('Mateo')} className="flex-1 sm:flex-none">
            <Plus size={17} /> {formato.accion}
          </Boton>
          <Boton variante="contorno" onClick={() => onActa?.(tablero)}>
            <ScrollText size={16} /> Ver el acta
          </Boton>
          <Boton variante="fantasma" onClick={tablero.reiniciar} className="ml-auto" tamano="sm">
            <RotateCcw size={14} /> Reiniciar
          </Boton>
        </div>
      ) : (
        <div className="px-4 pb-4 pt-3 sm:px-5">
          <p className="dato text-[0.6875rem] text-muted">
            Nadie discute el marcador: está aquí.
          </p>
        </div>
      )}
    </div>
  )
}

/* ── El acta: el tiquete que se publica solo ────────────────────── */

function Acta({ tablero, config, onCerrar }) {
  const {
    formato,
    regla,
    apuesta,
    duracion,
    ordenados,
    vivos,
    cooperativo,
    ganador,
    ultimo,
    reparto,
    modoPlata,
  } = tablero

  const LINEA_PLATA = {
    reparto: 'Se reparte entre ' + (vivos.length || 1) + ' que quedaron vivos',
    ganador: 'Se la lleva ' + (ganador?.nombre ?? 'el ganador'),
    recupera: 'Nadie cayó · cada quien recupera lo suyo',
    devuelta: 'Cayó el grupo · la vaca se devuelve completa',
  }
  const [copiado, setCopiado] = useState(false)
  const cerrarRef = useRef(null)

  const penitencia = penitenciaDe(config.penitencia)
  const textoPenitencia =
    config.penitencia === 'libre' && config.penitenciaLibre.trim()
      ? config.penitenciaLibre.trim()
      : penitencia.nombre + ' — ' + penitencia.linea

  useEffect(() => {
    cerrarRef.current?.focus()
    const alTeclear = (e) => {
      if (e.key === 'Escape') onCerrar()
    }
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
    formato.nombre + ' · ' + regla.nombre,
    '',
    ...ordenados.map(
      (j, i) => (j.caido ? 'x' : i + 1) + '. ' + j.nombre + ' — ' + j.valor + ' ' + formato.unidad,
    ),
    '',
    cooperativo
      ? vivos.length === ordenados.length
        ? 'Resultado: el grupo cumplió.'
        : 'Resultado: cayó el grupo entero.'
      : 'Gana: ' + (ganador?.nombre ?? '—') + ' · Paga: ' + (ultimo?.nombre ?? '—'),
    apuesta.penitencia ? 'Penitencia pendiente: ' + textoPenitencia : '',
    apuesta.plata ? LINEA_PLATA[modoPlata] + ': ' + pesos(reparto) : '',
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
      role="dialog"
      aria-modal="true"
      aria-label={'Acta del pike ' + config.nombre}
      ref={cerrarRef}
      tabIndex={-1}
      className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm outline-none"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCerrar()
      }}
    >
      <div className="w-full max-w-[420px]">
        <div className="acta-recorte overflow-hidden rounded-t-[22px] bg-surface-2 pt-0">
          {/* Cabecera del tiquete */}
          <div className="bg-accent px-5 py-3.5 text-bg">
            <div className="flex items-center justify-between">
              <span className="dato text-[0.625rem] font-semibold uppercase tracking-[0.22em]">
                Acta de cierre
              </span>
              <span className="dato text-[0.625rem] font-semibold">PIKE</span>
            </div>
          </div>

          <div className="px-5 pb-2 pt-5">
            <h3 className="h-display text-2xl">{config.nombre || 'Pike sin nombre'}</h3>
            <p className="dato mt-1 text-[0.6875rem] text-muted">
              {formato.nombre} · {regla.nombre} · {duracion.nombre.toLowerCase()}
            </p>

            <div className="my-4 border-t border-dashed border-line-2" />

            {/* Marcador final */}
            <ul className="m-0 list-none space-y-1.5 p-0">
              {ordenados.map((j, i) => (
                <li key={j.id} className="flex items-center gap-2.5">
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

            {/* Veredicto */}
            {cooperativo ? (
              <div className="rounded-2xl border border-line bg-bg px-4 py-3">
                <p className="eyebrow mb-1">Veredicto</p>
                <p className="h-display text-xl">
                  {vivos.length === ordenados.length ? 'El grupo cumplió' : 'Cayó el grupo entero'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-win/25 bg-win/[.07] px-3.5 py-3">
                  <p className="eyebrow mb-1 text-win">Gana</p>
                  <p className="truncate text-base font-semibold text-win">{ganador?.nombre ?? '—'}</p>
                  <p className="dato text-[0.625rem] text-muted">
                    {ganador?.valor} {formato.unidad}
                  </p>
                </div>
                <div className="rounded-2xl border border-out/25 bg-out/[.07] px-3.5 py-3">
                  <p className="eyebrow mb-1 text-out">Paga</p>
                  <p className="truncate text-base font-semibold text-out">{ultimo?.nombre ?? '—'}</p>
                  <p className="dato text-[0.625rem] text-muted">
                    {ultimo?.valor} {formato.unidad}
                  </p>
                </div>
              </div>
            )}

            {apuesta.penitencia && (
              <div className="mt-2 rounded-2xl border border-dashed border-accent/40 bg-accent-soft px-3.5 py-3">
                <p className="eyebrow mb-1 text-accent">Penitencia pendiente</p>
                <p className="text-sm text-ink">{textoPenitencia}</p>
              </div>
            )}

            {apuesta.plata && (
              <div className="mt-2 flex items-center justify-between rounded-2xl border border-gold/25 bg-gold/[.06] px-3.5 py-3">
                <span className="dato max-w-[62%] text-[0.6875rem] leading-snug text-muted">
                  {LINEA_PLATA[modoPlata]}
                </span>
                <span className="dato text-lg font-semibold tabular-nums text-gold">{pesos(reparto)}</span>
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

/* ═══════════════════════════════════════════════════════════════════
   5 · EL ARMADOR — cuatro decisiones, dos minutos
   ═══════════════════════════════════════════════════════════════════ */

const PASOS = [
  { n: '01', titulo: 'El formato', pregunta: '¿Qué tipo de pike es?' },
  { n: '02', titulo: 'Cómo se gana', pregunta: '¿Cuál es la regla de victoria?' },
  { n: '03', titulo: 'Qué se pone', pregunta: '¿Qué pone cada uno?' },
  { n: '04', titulo: 'La penitencia', pregunta: '¿Qué le toca al que pierde?' },
]

function Opcion({ activa, titulo, linea, pie, icono: Icono, className, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={activa}
      className={cx(
        'group relative w-full rounded-2xl border p-4 text-left transition duration-200',
        activa
          ? 'border-accent bg-accent-soft'
          : 'border-line bg-surface-2 hover:border-line-2 hover:bg-white/[.04]',
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        {Icono && (
          <span
            className={cx(
              'mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full transition',
              activa ? 'bg-accent text-bg' : 'bg-white/[.06] text-muted group-hover:text-ink',
            )}
          >
            <Icono size={15} />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="text-[0.9375rem] font-medium text-ink">{titulo}</span>
            {activa && <Check size={14} className="shrink-0 text-accent" />}
          </span>
          <span className="mt-0.5 block text-[0.8125rem] leading-snug text-ink/75">{linea}</span>
          {pie && <span className="dato mt-1.5 block text-[0.6875rem] text-muted">{pie}</span>}
        </span>
      </div>
    </button>
  )
}

function Armador({ resaltar }) {
  const [config, setConfig] = useState(PIKE_HERO)
  const [paso, setPaso] = useState(1)
  const [listo, setListo] = useState(false)
  const [acta, setActa] = useState(null)
  const cajaRef = useRef(null)

  const formato = formatoDe(config.formato)
  const apuesta = apuestaDe(config.apuesta)
  const set = (parche) => setConfig((c) => ({ ...c, ...parche }))

  const elegirFormato = (f) => {
    const reglaValida = f.reglas.includes(config.regla) ? config.regla : f.reglas[0]
    set({
      formato: f.id,
      regla: reglaValida,
      duracion: f.id === 'noche' ? 'noche' : config.duracion === 'noche' ? 'mes' : config.duracion,
      queSeCuenta: f.campoLibre ? config.queSeCuenta : '',
    })
    setPaso(2)
  }

  const elegirApuesta = (a) => {
    set({ apuesta: a.id })
    setPaso(4)
  }

  const vaca = apuesta.plata ? config.monto * formato.jugadores : 0

  const irAlTablero = () => {
    setListo(true)
    requestAnimationFrame(() => {
      cajaRef.current?.scrollIntoView({ behavior: reduccionDeMovimiento() ? 'auto' : 'smooth', block: 'center' })
    })
  }

  return (
    <div
      ref={cajaRef}
      id="armador"
      className={cx(
        'scroll-mt-28 rounded-[26px] border border-line bg-surface/70 p-3 backdrop-blur sm:p-4',
        resaltar && 'pulso-destino',
      )}
    >
      {listo ? (
        <div className="subir-punto">
          <Tablero config={config} interactivo onActa={(t) => setActa(t)} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
            <p className="text-[0.8125rem] text-muted">
              Este tablero salió de tus cuatro decisiones. Cámbialas y mira cómo cambia.
            </p>
            <Boton
              variante="fantasma"
              tamano="sm"
              onClick={() => {
                setListo(false)
                setPaso(1)
              }}
            >
              <RotateCcw size={14} /> Armar otro pike
            </Boton>
          </div>
        </div>
      ) : (
        <>
          {/* Detalles que acompañan al pike, siempre a la vista. */}
          <div className="mb-3 grid gap-3 rounded-2xl border border-line bg-bg p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <label className="block">
              <span className="eyebrow">Nombre del pike</span>
              <input
                type="text"
                value={config.nombre}
                onChange={(e) => set({ nombre: e.target.value })}
                placeholder="Agosto sin excusas"
                maxLength={40}
                className="h-display mt-1.5 w-full border-0 bg-transparent p-0 text-xl text-ink outline-none placeholder:text-muted sm:text-2xl"
              />
            </label>
            <div>
              <span className="eyebrow">Duración</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {DURACIONES.map((d) => (
                  <Pastilla
                    key={d.id}
                    activa={config.duracion === d.id}
                    onClick={() => set({ duracion: d.id })}
                    className="text-[0.8125rem]"
                  >
                    {d.nombre}
                  </Pastilla>
                ))}
              </div>
            </div>
          </div>

          {/* Los cuatro pasos. */}
          <div className="mb-4 flex items-center gap-1.5 px-1">
            {PASOS.map((p, i) => {
              const n = i + 1
              const hecho = n < paso
              return (
                <button
                  key={p.n}
                  type="button"
                  onClick={() => setPaso(n)}
                  className={cx(
                    'group flex flex-1 flex-col gap-1.5 rounded-lg py-1 text-left transition',
                    n > paso && 'opacity-45',
                  )}
                  aria-current={n === paso ? 'step' : undefined}
                >
                  <span
                    className={cx(
                      'h-[3px] w-full rounded-full transition-colors duration-300',
                      n === paso ? 'bg-accent' : hecho ? 'bg-accent/45' : 'bg-white/10',
                    )}
                  />
                  <span
                    className={cx(
                      'dato text-[0.625rem] uppercase tracking-[0.12em]',
                      n === paso ? 'text-accent' : 'text-muted',
                    )}
                  >
                    <span className="mr-1.5">{p.n}</span>
                    <span className="hidden sm:inline">{p.titulo}</span>
                  </span>
                </button>
              )
            })}
          </div>

          <div className="px-1 pb-1">
            <p className="mb-3 text-[0.9375rem] text-ink">{PASOS[paso - 1].pregunta}</p>

            {/* ── 01 · Formato ─────────────────────────────────── */}
            {paso === 1 && (
              <div className="space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  {FORMATOS.map((f) => (
                    <Opcion
                      key={f.id}
                      activa={config.formato === f.id}
                      titulo={f.nombre}
                      linea={f.linea}
                      pie={f.ejemplo}
                      icono={f.icono}
                      onClick={() => elegirFormato(f)}
                    />
                  ))}
                </div>
                {formato.campoLibre && (
                  <label className="block rounded-2xl border border-dashed border-accent/40 bg-accent-soft p-4">
                    <span className="eyebrow text-accent">{formato.campoLibre}</span>
                    <input
                      type="text"
                      value={config.queSeCuenta}
                      onChange={(e) => set({ queSeCuenta: e.target.value })}
                      placeholder={formato.ejemploLibre}
                      maxLength={48}
                      className="mt-1.5 w-full border-0 bg-transparent p-0 text-[0.9375rem] text-ink outline-none placeholder:text-muted"
                    />
                    <span className="mt-2 block text-[0.75rem] text-muted">
                      Campo libre. Pike no propone opciones y no opina.
                    </span>
                  </label>
                )}
              </div>
            )}

            {/* ── 02 · Regla de victoria ───────────────────────── */}
            {paso === 2 && (
              <div className="space-y-2">
                {formato.reglas.map((id) => (
                  <Opcion
                    key={id}
                    activa={config.regla === id}
                    titulo={REGLAS[id].nombre}
                    linea={REGLAS[id].linea}
                    onClick={() => {
                      set({ regla: id })
                      setPaso(3)
                    }}
                  />
                ))}
                <p className="dato px-1 pt-1 text-[0.6875rem] text-muted">
                  Las reglas se filtran según el formato: «{formato.nombre}» solo admite estas.
                </p>
              </div>
            )}

            {/* ── 03 · La apuesta ──────────────────────────────── */}
            {paso === 3 && (
              <div className="space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  {APUESTAS.map((a) => (
                    <Opcion
                      key={a.id}
                      activa={config.apuesta === a.id}
                      titulo={a.nombre}
                      linea={a.linea}
                      pie={a.paraQuien}
                      onClick={() => elegirApuesta(a)}
                    />
                  ))}
                </div>
                {apuesta.plata && (
                  <div className="rounded-2xl border border-gold/25 bg-gold/[.05] p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="eyebrow text-gold/90">Monto por persona</span>
                      <span className="dato text-lg font-semibold tabular-nums text-gold">
                        {pesos(config.monto)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={MONTO_MIN}
                      max={MONTO_MAX}
                      step={MONTO_PASO}
                      value={config.monto}
                      onChange={(e) => set({ monto: Number(e.target.value) })}
                      aria-label="Monto por persona"
                      className="mt-3 w-full accent-[#F2C14E]"
                    />
                    <p className="dato mt-2 text-[0.8125rem] text-muted">
                      {formato.jugadores} personas × {pesos(config.monto)} ={' '}
                      <span className="font-semibold text-gold">{pesos(vaca)}</span> en la vaca
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ── 04 · La penitencia ───────────────────────────── */}
            {paso === 4 && (
              <div className="space-y-3">
                {apuesta.penitencia ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {PENITENCIAS.map((p) => (
                        <Pastilla
                          key={p.id}
                          activa={config.penitencia === p.id}
                          onClick={() => set({ penitencia: p.id })}
                        >
                          {p.nombre}
                        </Pastilla>
                      ))}
                    </div>
                    {config.penitencia === 'libre' ? (
                      <label className="block rounded-2xl border border-dashed border-accent/40 bg-accent-soft p-4">
                        <span className="eyebrow text-accent">Escriban la suya</span>
                        <input
                          type="text"
                          value={config.penitenciaLibre}
                          onChange={(e) => set({ penitenciaLibre: e.target.value })}
                          placeholder="El que pierde canta el himno en el parqueadero"
                          maxLength={70}
                          className="mt-1.5 w-full border-0 bg-transparent p-0 text-[0.9375rem] text-ink outline-none placeholder:text-muted"
                        />
                      </label>
                    ) : (
                      <p className="rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[0.875rem] text-muted">
                        {penitenciaDe(config.penitencia).linea}
                      </p>
                    )}
                    <p className="dato px-1 text-[0.6875rem] text-muted">
                      Se vota hoy y queda cerrada. Nadie la renegocia el último día.
                    </p>
                  </>
                ) : (
                  <p className="rounded-2xl border border-dashed border-line-2 px-4 py-5 text-center text-[0.875rem] text-muted">
                    «{apuesta.nombre}» no lleva penitencia.
                    <br />
                    Al que pierda le queda el acta, que a veces duele más.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-line px-1 pt-4">
            <Boton
              variante="fantasma"
              tamano="sm"
              onClick={() => setPaso((p) => Math.max(1, p - 1))}
              disabled={paso === 1}
            >
              Atrás
            </Boton>
            <span className="dato ml-auto hidden text-[0.6875rem] text-muted sm:block">
              {formato.nombre} · {REGLAS[config.regla].nombre} · {apuesta.nombre}
            </span>
            {paso < 4 ? (
              <Boton variante="contorno" onClick={() => setPaso((p) => p + 1)}>
                Siguiente <ArrowRight size={16} />
              </Boton>
            ) : (
              <Boton onClick={irAlTablero}>
                Ver el tablero <ArrowRight size={16} />
              </Boton>
            )}
          </div>
        </>
      )}

      {acta && <Acta tablero={acta} config={config} onCerrar={() => setActa(null)} />}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   6 · LA LANDING
   ═══════════════════════════════════════════════════════════════════ */

const ENLACES = [
  { href: '#motor', texto: 'Cómo funciona' },
  { href: '#tipos', texto: 'Tipos de pike' },
  { href: '#precios', texto: 'Precios' },
]

function Logo({ className }) {
  return (
    <span className={cx('h-display inline-flex items-center gap-2 text-lg tracking-tight', className)}>
      <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-accent text-bg">
        <span className="h-display text-sm leading-none">P</span>
      </span>
      PIKE
    </span>
  )
}

function Barra({ onArmar }) {
  const [pegada, setPegada] = useState(false)
  const [abierto, setAbierto] = useState(false)

  useEffect(() => {
    const alScroll = () => setPegada(window.scrollY > 12)
    alScroll()
    window.addEventListener('scroll', alScroll, { passive: true })
    return () => window.removeEventListener('scroll', alScroll)
  }, [])

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
        pegada ? 'border-b border-line bg-bg/80 backdrop-blur-xl' : 'border-b border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="shrink-0" aria-label="Pike, ir al inicio">
          <Logo />
        </a>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Principal">
          {ENLACES.map((e) => (
            <a
              key={e.href}
              href={e.href}
              className="text-sm text-muted transition-colors hover:text-ink"
            >
              {e.texto}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Boton tamano="sm" onClick={onArmar} className="hidden sm:inline-flex">
            Armar un pike
          </Boton>
          <button
            type="button"
            onClick={() => setAbierto((a) => !a)}
            aria-expanded={abierto}
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:text-ink md:hidden"
          >
            {abierto ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {abierto && (
        <div className="border-t border-line bg-bg/95 px-5 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Principal, móvil">
            {ENLACES.map((e) => (
              <a
                key={e.href}
                href={e.href}
                onClick={() => setAbierto(false)}
                className="rounded-xl px-2 py-2.5 text-[0.9375rem] text-muted transition hover:bg-white/[.05] hover:text-ink"
              >
                {e.texto}
              </a>
            ))}
          </nav>
          <Boton
            className="mt-3 w-full sm:hidden"
            onClick={() => {
              setAbierto(false)
              onArmar()
            }}
          >
            Armar un pike
          </Boton>
        </div>
      )}
    </header>
  )
}

/* ── Sección 2 · Hero ───────────────────────────────────────────── */

function Hero({ onArmar }) {
  return (
    <div id="top" className="relative overflow-hidden">
      <div className="malla-hero pointer-events-none absolute inset-0" aria-hidden="true" />
      <Seccion className="relative pb-16 pt-28 sm:pb-24 sm:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-14">
          <div>
            <Eyebrow>Para grupos de amigos · Colombia</Eyebrow>
            <h1 className="h-display mt-5 text-[clamp(2.6rem,8.2vw,5.4rem)]">
              Ustedes ponen el pike.
              <br />
              Nosotros cobramos
              <br />
              <span className="text-accent">al que pierda.</span>
            </h1>
            <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted sm:text-lg">
              Arma cualquier apuesta con tus amigos en dos minutos. Con plata, con penitencia o solo
              por el orgullo. Nosotros llevamos la cuenta para que nadie se haga el loco.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Boton tamano="lg" onClick={onArmar}>
                Armar un pike <ArrowRight size={18} />
              </Boton>
              <Boton as="a" href="#motor" tamano="lg" variante="contorno">
                Ver cómo funciona
              </Boton>
            </div>
            <p className="dato mt-6 text-[0.75rem] text-muted">
              Gratis sin plata · Sin descargar nada · Entras con un link
            </p>
          </div>

          <div className="lg:pl-2">
            <Tablero config={PIKE_HERO} compacta />
          </div>
        </div>
      </Seccion>
    </div>
  )
}

/* ── Sección 3 · El problema ────────────────────────────────────── */

const CHAT = [
  { de: 'Juanjo', texto: 'listo, el que menos vaya al gym paga el almuerzo', mio: false },
  { de: 'Camila', texto: 'hecho 💪', mio: true },
  { de: 'Mateo', texto: 'yo fui el martes', mio: false },
  { de: 'Valeria', texto: 'no, eso no cuenta', mio: false },
  { de: 'Samuel', texto: '¿en qué quedamos?', mio: true },
]

const CIFRAS = [
  { cifra: '4 días', etiqueta: 'dura la apuesta antes de que nadie recuerde el marcador' },
  { cifra: '0', etiqueta: 'apps que sirvan para esto' },
  { cifra: '1', etiqueta: 'el que siempre queda debiendo' },
]

function Problema() {
  return (
    <Seccion id="problema" className="py-20 sm:py-28">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <Eyebrow>El problema</Eyebrow>
          <h2 className="h-display mt-4 text-[clamp(2rem,5.4vw,3.4rem)]">
            Toda apuesta entre amigos <em className="font-medium not-italic text-accent">se muere en el chat.</em>
          </h2>
          <div className="mt-6 max-w-[52ch] space-y-4 text-[1.0625rem] leading-relaxed text-muted">
            <p>
              Alguien lanza el reto. Todo el mundo se prende. Se define una regla más o menos y una
              consecuencia más o menos. Y a los cuatro días nadie se acuerda del marcador, nadie sabe si
              el martes contaba, y el que va perdiendo dice que eso no valía así.
            </p>
            <p className="text-ink">La apuesta no se pierde. Se disuelve.</p>
          </div>
        </div>

        {/* La maqueta del chat, que es donde muere el pike. */}
        <div className="relative">
          <div className="rounded-[24px] border border-line bg-surface p-4 sm:p-5">
            <p className="dato mb-4 text-[0.6875rem] text-muted">Los del semestre · 6 miembros</p>
            <ul className="m-0 list-none space-y-2.5 p-0">
              {CHAT.map((m, i) => (
                <li
                  key={m.texto}
                  className={cx('flex', m.mio ? 'justify-end' : 'justify-start')}
                  style={{ opacity: 1 - i * 0.16 }}
                >
                  <span
                    className={cx(
                      'max-w-[80%] rounded-2xl px-3.5 py-2 text-[0.875rem] leading-snug',
                      m.mio
                        ? 'rounded-br-md bg-accent/[.14] text-ink'
                        : 'rounded-bl-md bg-surface-2 text-ink',
                    )}
                  >
                    {!m.mio && <span className="dato mb-0.5 block text-[0.625rem] text-muted">{m.de}</span>}
                    {m.texto}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 h-8 bg-gradient-to-b from-transparent to-surface" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-3 sm:grid-cols-3">
        {CIFRAS.map((c) => (
          <Tarjeta key={c.etiqueta} className="p-6">
            <p className="h-display text-[clamp(2.4rem,6vw,3.2rem)] text-accent">{c.cifra}</p>
            <p className="mt-2 max-w-[26ch] text-[0.875rem] leading-snug text-muted">{c.etiqueta}</p>
          </Tarjeta>
        ))}
      </div>
    </Seccion>
  )
}

/* ── Sección 4 · El motor ───────────────────────────────────────── */

const BLOQUES = [
  {
    n: '01',
    titulo: 'El formato',
    texto:
      '¿Es de sostener algo en el tiempo, de contar puntos, uno contra uno, en equipo, o de una sola noche?',
    pastillas: ['Constancia', 'Conteo', 'Duelo', 'En equipo', 'Una noche'],
  },
  {
    n: '02',
    titulo: 'Cómo se gana',
    texto:
      'Último en pie, el que más, el que menos, el primero en llegar a la meta, o todos o ninguno.',
    pastillas: ['Último en pie', 'El que más', 'El que menos', 'Primero en llegar', 'Todos o ninguno'],
  },
  {
    n: '03',
    titulo: 'Qué se pone',
    texto:
      'Vaca de plata, penitencia, las dos, o nada más que el orgullo. La plata es opcional y la mayoría de los pikes no la lleva.',
    pastillas: ['Vaca', 'Vaca mensual', 'Penitencia', 'Mixto', 'Solo orgullo'],
  },
  {
    n: '04',
    titulo: 'La penitencia',
    texto: 'La vota el grupo el día uno y queda firmada. Nadie la renegocia el último día.',
    pastillas: ['La cuenta', 'El chofer', 'La foto', 'El regalo', 'Ley seca', 'La libre'],
  },
]

function Motor({ resaltar }) {
  return (
    <Seccion id="motor" className="py-20 sm:py-28">
      <div className="max-w-[46ch]">
        <Eyebrow>El motor</Eyebrow>
        <h2 className="h-display mt-4 text-[clamp(2rem,5.4vw,3.4rem)]">
          Cuatro decisiones. Dos minutos. Ya está armado.
        </h2>
        <p className="mt-5 text-[1.0625rem] leading-relaxed text-muted">
          Pike llega vacío a propósito. No traemos retos de gimnasio ni de meditación: el pike lo
          inventan ustedes. Nosotros solo llevamos el marcador.
        </p>
      </div>

      <ol className="mt-14 grid list-none gap-x-10 gap-y-10 p-0 sm:grid-cols-2">
        {BLOQUES.map((b) => (
          <li key={b.n} className="border-t border-line pt-5">
            <div className="flex items-baseline gap-3">
              <span className="dato text-[0.75rem] text-accent">{b.n}</span>
              <h3 className="h-display text-xl">{b.titulo}</h3>
            </div>
            <p className="mt-2.5 max-w-[42ch] text-[0.9375rem] leading-relaxed text-muted">{b.texto}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {b.pastillas.map((p) => (
                <span
                  key={p}
                  className="rounded-full border border-line px-3 py-1 text-[0.75rem] text-muted"
                >
                  {p}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>

      {/* El demo: la misma máquina, funcionando. */}
      <div className="mt-16">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow tono="accent">Pruébalo aquí</Eyebrow>
            <p className="mt-2 max-w-[44ch] text-[0.9375rem] text-muted">
              Arma un pike de verdad. Al final sale el tablero, y el tablero se mueve.
            </p>
          </div>
          <span className="dato text-[0.6875rem] text-muted">Demo · no se guarda nada</span>
        </div>
        <Armador resaltar={resaltar} />
      </div>
    </Seccion>
  )
}

/* ── Sección 5 · Tipos de pike ──────────────────────────────────── */

const TIPOS = [
  {
    formato: 'Constancia',
    pike: 'Gimnasio 5 veces por semana, todo el mes',
    penitencia: 'El que caiga invita a comer',
    color: '#FF5C1A',
  },
  {
    formato: 'Conteo',
    pike: 'Quién mete más goles en el fútbol de los jueves',
    penitencia: 'El último es el chofer del próximo plan',
    color: '#5B8DEF',
  },
  {
    formato: 'El que menos',
    pike: 'Quién gasta menos plata en el semestre',
    penitencia: 'La foto que elija el grupo',
    color: '#34D07F',
  },
  {
    formato: 'Duelo',
    pike: 'Vos contra mí: quién estudia más horas',
    penitencia: 'Ley seca el fin de semana',
    color: '#C468E8',
  },
  {
    formato: 'En equipo',
    pike: 'Que nadie llegue tarde a clase esta semana',
    penitencia: 'Si uno falla, pagan todos',
    color: '#F2C14E',
  },
  {
    formato: 'Una noche',
    pike: 'Lo que ustedes quieran contar esta noche',
    penitencia: 'La que se inventen',
    color: '#F2637C',
  },
]

function Tipos() {
  return (
    <Seccion id="tipos" className="py-20 sm:py-28">
      <div className="max-w-[42ch]">
        <Eyebrow>Ejemplos</Eyebrow>
        <h2 className="h-display mt-4 text-[clamp(2rem,5.4vw,3.4rem)]">
          Cualquier cosa que se pueda contar, se puede apostar.
        </h2>
      </div>

      <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TIPOS.map((t) => (
          <article
            key={t.pike}
            className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[20px] border border-line bg-surface p-5 transition duration-300 hover:border-line-2"
          >
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-[.13] transition-opacity duration-300 group-hover:opacity-25"
              style={{ background: 'radial-gradient(120% 90% at 50% 0%, ' + t.color + ', transparent 70%)' }}
              aria-hidden="true"
            />
            <div className="relative">
              <span
                className="dato inline-block rounded-full px-2.5 py-1 text-[0.625rem] uppercase tracking-[0.12em]"
                style={{ background: t.color + '1f', color: t.color }}
              >
                {t.formato}
              </span>
              <p className="h-display mt-4 text-[1.375rem] leading-[1.15]">{t.pike}</p>
            </div>
            <p className="relative mt-6 border-t border-line pt-3 text-[0.8125rem] text-muted">
              {t.penitencia}
            </p>
          </article>
        ))}
      </div>

      <p className="dato mt-6 text-[0.8125rem] text-muted">
        El campo de «qué se cuenta» es libre. Pike no opina.
      </p>
    </Seccion>
  )
}

/* ── Sección 6 · El árbitro ─────────────────────────────────────── */

const ARBITRO = [
  {
    icono: Flame,
    titulo: 'Marcador en vivo',
    texto: 'Quién va ganando, quién ya cayó y cuánto queda. Se actualiza al toque.',
  },
  {
    icono: Gavel,
    titulo: 'Objeciones',
    texto: '¿Que eso no valía? Cualquiera objeta y vota el grupo. Se acabó la discusión.',
  },
  {
    icono: ScrollText,
    titulo: 'El acta',
    texto: 'Al cerrar, una imagen con el marcador final y la penitencia pendiente. Lista para el grupo.',
  },
]

function Arbitro() {
  return (
    <Seccion className="py-20 sm:py-28">
      <div className="max-w-[42ch]">
        <Eyebrow>El árbitro</Eyebrow>
        <h2 className="h-display mt-4 text-[clamp(2rem,5.4vw,3.4rem)]">
          Alguien tiene que anotar.{' '}
          <em className="font-medium not-italic text-accent">Ese alguien somos nosotros.</em>
        </h2>
      </div>
      <div className="mt-12 grid gap-3 sm:grid-cols-3">
        {ARBITRO.map((a) => (
          <Tarjeta key={a.titulo} className="p-6">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft text-accent">
              <a.icono size={18} />
            </span>
            <h3 className="h-display mt-5 text-lg">{a.titulo}</h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{a.texto}</p>
          </Tarjeta>
        ))}
      </div>
      <p className="mt-8 max-w-[54ch] text-[0.875rem] text-muted">
        Pike no deja crear retos de peso, dieta ni ayuno. Solo acciones —fui, hice, entregué—, nunca
        metas sobre el cuerpo.
      </p>
    </Seccion>
  )
}

/* ── Sección 7 · Precios ────────────────────────────────────────── */

const PLANES = [
  {
    nombre: 'Sin plata',
    precio: '$0',
    unidad: 'siempre',
    linea: 'Pikes con penitencia o solo por orgullo. Sin límite.',
    incluye: ['Todos los formatos', 'Tablero en vivo', 'Acta compartible', 'Hasta 12 personas'],
  },
  {
    nombre: 'Con vaca',
    precio: '$3.900',
    unidad: 'por persona, una sola vez',
    linea: 'Se paga al entrar al pike, no cada mes.',
    incluye: [
      'Todo lo anterior',
      'Vaca congelada hasta el cierre',
      'Reparto automático',
      'Cuota fija, no un porcentaje del pote',
    ],
    destacado: true,
  },
  {
    nombre: 'Pike Pro',
    precio: '$9.900',
    unidad: 'al mes',
    linea: 'Para el que vive en pike.',
    incluye: [
      'Pikes ilimitados a la vez',
      'Ligas grandes',
      'Historial y estadísticas',
      'Verificación con Strava y la app de salud',
    ],
  },
]

function Precios({ onArmar }) {
  return (
    <Seccion id="precios" className="py-20 sm:py-28">
      <div className="max-w-[42ch]">
        <Eyebrow>Precios</Eyebrow>
        <h2 className="h-display mt-4 text-[clamp(2rem,5.4vw,3.4rem)]">Casi todo es gratis.</h2>
      </div>

      <div className="mt-12 grid gap-3 lg:grid-cols-3">
        {PLANES.map((p) => (
          <div
            key={p.nombre}
            className={cx(
              'relative flex flex-col rounded-[20px] border p-6',
              p.destacado ? 'border-accent bg-accent-soft' : 'border-line bg-surface',
            )}
          >
            {p.destacado && (
              <span className="dato absolute -top-2.5 left-6 rounded-full bg-accent px-2.5 py-0.5 text-[0.625rem] uppercase tracking-[0.14em] text-bg">
                La más usada con plata
              </span>
            )}
            <h3 className="h-display text-lg">{p.nombre}</h3>
            <p className="mt-4 flex items-baseline gap-2">
              <span className="dato text-[2.5rem] font-semibold leading-none tabular-nums">
                {p.precio}
              </span>
            </p>
            <p className="dato mt-2 text-[0.6875rem] text-muted">{p.unidad}</p>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">{p.linea}</p>
            <ul className="mt-5 mb-6 list-none space-y-2 p-0">
              {p.incluye.map((i) => (
                <li key={i} className="flex items-start gap-2.5 text-[0.875rem] text-muted">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent" />
                  {i}
                </li>
              ))}
            </ul>
            <Boton
              className="mt-auto w-full"
              variante={p.destacado ? 'solido' : 'contorno'}
              onClick={onArmar}
            >
              Armar un pike
            </Boton>
          </div>
        ))}
      </div>

      <p className="mt-6 text-[0.875rem] text-muted">
        Cobramos por operar el pike, no un porcentaje de lo que ustedes pongan.
      </p>
    </Seccion>
  )
}

/* ── Sección 8 · FAQ ────────────────────────────────────────────── */

const PREGUNTAS = [
  {
    p: '¿Toca poner plata?',
    r: 'No. La mayoría de los pikes se juegan solo con penitencia. La plata es una opción que activa el grupo si quiere.',
  },
  {
    p: '¿Quién decide si cumplí?',
    r: 'El grupo. Subes la prueba y cualquiera puede objetar; si objeta, se vota. En Pike Pro se conecta con Strava o la app de salud y no hay nada que discutir.',
  },
  {
    p: '¿Qué pasa si nadie gana?',
    r: 'Cada quien recupera lo suyo. Nadie se enriquece con el desastre colectivo.',
  },
  {
    p: '¿Puedo salirme a mitad de pike?',
    r: 'El grupo puede liberarte por votación. Si te sales por tu cuenta, cuenta como caída.',
  },
  { p: '¿Cuántos podemos ser?', r: 'De 2 a 12. Más de doce, en Pike Pro.' },
  {
    p: '¿Sirve para retos de peso o dieta?',
    r: 'No, y es a propósito. Pike mide acciones, nunca metas sobre el cuerpo.',
  },
]

function Faq() {
  const [abierta, setAbierta] = useState(0)
  return (
    <Seccion className="py-20 sm:py-28">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16">
        <div>
          <Eyebrow>Preguntas</Eyebrow>
          <h2 className="h-display mt-4 text-[clamp(1.9rem,4.6vw,2.8rem)]">Lo que siempre preguntan.</h2>
        </div>
        <ul className="m-0 list-none p-0">
          {PREGUNTAS.map((q, i) => {
            const activa = abierta === i
            return (
              <li key={q.p} className="border-t border-line last:border-b">
                <button
                  type="button"
                  onClick={() => setAbierta(activa ? -1 : i)}
                  aria-expanded={activa}
                  className="flex w-full items-start gap-4 py-5 text-left"
                >
                  <span className="dato mt-1 text-[0.75rem] text-accent">
                    .{String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 text-[1.0625rem] font-medium text-ink">{q.p}</span>
                  <ChevronDown
                    size={18}
                    className={cx(
                      'mt-1 shrink-0 text-muted transition-transform duration-300',
                      activa && 'rotate-180 text-accent',
                    )}
                  />
                </button>
                <div
                  className="grid transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
                  style={{ gridTemplateRows: activa ? '1fr' : '0fr', opacity: activa ? 1 : 0 }}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[62ch] pb-6 pl-[3.25rem] pr-8 text-[0.9375rem] leading-relaxed text-muted">
                      {q.r}
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </Seccion>
  )
}

/* ── Sección 9 · Cierre ─────────────────────────────────────────── */

function Cierre({ onArmar }) {
  return (
    <Seccion anchoCompleto className="pb-20 pt-8 sm:pb-28">
      <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-[28px] border border-accent/25 px-6 py-20 text-center sm:px-10 sm:py-28">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(90% 120% at 50% 0%, rgba(255,92,26,.28), transparent 62%), radial-gradient(70% 90% at 50% 110%, rgba(190,40,130,.2), transparent 60%)',
          }}
          aria-hidden="true"
        />
        <div className="relative">
          <h2 className="h-display text-[clamp(2.6rem,8vw,5rem)]">¿Cuál es el pike?</h2>
          <p className="mx-auto mt-5 max-w-[38ch] text-[1.0625rem] text-muted sm:text-xl">
            Ármalo en dos minutos y mándale el link al grupo.
          </p>
          <Boton tamano="lg" className="mt-9" onClick={onArmar}>
            Armar un pike <ArrowRight size={18} />
          </Boton>
          <p className="dato mt-6 text-[0.75rem] text-muted">
            Gratis · Sin descargar nada · Sin tarjeta
          </p>
        </div>
      </div>
    </Seccion>
  )
}

/* ── Sección 10 · Pie ───────────────────────────────────────────── */

const PIE = [
  { titulo: 'Producto', enlaces: ['Cómo funciona', 'El tablero', 'El acta', 'Pike Pro'] },
  { titulo: 'Tipos de pike', enlaces: ['Constancia', 'Conteo', 'Duelo', 'En equipo', 'Una noche'] },
  { titulo: 'Precios', enlaces: ['Sin plata', 'Con vaca', 'Pike Pro', 'Ligas patrocinadas'] },
  { titulo: 'Contacto', enlaces: ['Aliados', 'Universidades', 'Prensa', 'Soporte'] },
]

function Pie() {
  return (
    <footer className="border-t border-line px-5 py-14 sm:px-8">
      <div className="mx-auto grid w-full max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-[34ch] text-[0.875rem] leading-relaxed text-muted">
            El árbitro de las apuestas entre amigos. Ustedes ponen el pike; nosotros llevamos la
            cuenta y cobramos al que pierda.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {PIE.map((c) => (
            <div key={c.titulo}>
              <p className="eyebrow">{c.titulo}</p>
              <ul className="mt-3 list-none space-y-2 p-0">
                {c.enlaces.map((e) => (
                  <li key={e}>
                    <a
                      href="#top"
                      className="text-[0.875rem] text-muted transition-colors hover:text-ink"
                    >
                      {e}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-12 flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <p className="dato text-[0.6875rem] text-muted">© 2026 Pike · Hecho en Medellín.</p>
        <p className="dato text-[0.6875rem] text-muted">
          Pike no es una casa de apuestas. La plata es del grupo y vuelve al grupo.
        </p>
      </div>
    </footer>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   7 · APP
   ═══════════════════════════════════════════════════════════════════ */

export default function App() {
  const [resaltar, setResaltar] = useState(false)

  const irAlArmador = useCallback(() => {
    const nodo = document.getElementById('armador')
    if (!nodo) return
    nodo.scrollIntoView({
      behavior: reduccionDeMovimiento() ? 'auto' : 'smooth',
      block: 'center',
    })
    setResaltar(false)
    requestAnimationFrame(() => setResaltar(true))
    window.setTimeout(() => setResaltar(false), 1700)
  }, [])

  return (
    <>
      <a
        href="#motor"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-bg"
      >
        Saltar al contenido
      </a>
      <Barra onArmar={irAlArmador} />
      <main>
        <Hero onArmar={irAlArmador} />
        <Problema />
        <Motor resaltar={resaltar} />
        <Tipos />
        <Arbitro />
        <Precios onArmar={irAlArmador} />
        <Faq />
        <Cierre onArmar={irAlArmador} />
      </main>
      <Pie />
    </>
  )
}
