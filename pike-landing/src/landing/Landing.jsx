/**
 * LA LANDING — diez secciones para entender Pike en treinta segundos.
 *
 * Todo lo que se puede hacer de verdad vive detrás del ingreso; aquí solo se
 * explica, se muestra el tablero funcionando y se invita a entrar.
 */
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ChevronDown,
  Flame,
  Gavel,
  Menu,
  ScrollText,
  X,
} from 'lucide-react'
import { CONFIG_BASE, nuevoPike, reducirPike } from '../lib/pike.js'
import { Boton, Eyebrow, Logo, Tarjeta, cx, useReveal } from '../lib/ui.jsx'
import Tablero from '../componentes/Tablero.jsx'
import Acta from '../componentes/Acta.jsx'

/* ── envoltura de sección con aparición al scroll ──────────────── */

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

/* ── 1 · Barra superior ────────────────────────────────────────── */

const ENLACES = [
  { href: '#motor', texto: 'Cómo funciona' },
  { href: '#tipos', texto: 'Tipos de pike' },
  { href: '#precios', texto: 'Precios' },
]

function Barra({ onEntrar }) {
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
        <a href="#top" className="shrink-0 transition hover:opacity-80" aria-label="Pike, ir al inicio">
          <Logo />
        </a>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Principal">
          {ENLACES.map((e) => (
            <a
              key={e.href}
              href={e.href}
              className="relative py-1 text-sm text-muted transition-colors hover:text-ink after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              {e.texto}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Boton tamano="sm" onClick={onEntrar} className="hidden sm:inline-flex">
            Entrar
          </Boton>
          <button
            type="button"
            onClick={() => setAbierto((a) => !a)}
            aria-expanded={abierto}
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:rotate-90 hover:text-ink md:hidden"
          >
            {abierto ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {abierto && (
        <div className="entra border-t border-line bg-bg/95 px-5 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Principal, móvil">
            {ENLACES.map((e, i) => (
              <a
                key={e.href}
                href={e.href}
                onClick={() => setAbierto(false)}
                style={{ '--i': i }}
                className="entra rounded-xl px-2 py-2.5 text-[0.9375rem] text-muted transition hover:bg-white/[.05] hover:text-ink"
              >
                {e.texto}
              </a>
            ))}
          </nav>
          <Boton
            className="mt-3 w-full sm:hidden"
            onClick={() => {
              setAbierto(false)
              onEntrar()
            }}
          >
            Entrar
          </Boton>
        </div>
      )}
    </header>
  )
}

/* ── 2 · Hero ──────────────────────────────────────────────────── */

function Hero({ onEntrar, pike, onAccion, onActa }) {
  return (
    <div id="top" className="relative overflow-hidden">
      <div className="malla-hero pointer-events-none absolute inset-0" aria-hidden="true" />
      <Seccion className="relative pb-16 pt-28 sm:pb-24 sm:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,470px)] lg:gap-14">
          <div>
            <Eyebrow>Para grupos de amigos · Colombia</Eyebrow>
            <h1 className="h-display mt-5 text-[clamp(2.6rem,8.2vw,5.4rem)]">
              <span className="entra block" style={{ '--i': 0 }}>
                Ustedes ponen el pike.
              </span>
              <span className="entra block" style={{ '--i': 1 }}>
                Nosotros cobramos
              </span>
              <span className="entra block text-accent" style={{ '--i': 2 }}>
                al que pierda.
              </span>
            </h1>
            <p
              className="entra mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted sm:text-lg"
              style={{ '--i': 3 }}
            >
              Arma cualquier apuesta con tus amigos en dos minutos. Con plata, con penitencia o solo
              por el orgullo. Nosotros llevamos la cuenta para que nadie se haga el loco.
            </p>
            <div className="entra mt-8 flex flex-wrap gap-3" style={{ '--i': 4 }}>
              <Boton tamano="lg" onClick={onEntrar}>
                Armar un pike <ArrowRight size={18} className="avanza" />
              </Boton>
              <Boton as="a" href="#motor" tamano="lg" variante="contorno">
                Ver cómo funciona
              </Boton>
            </div>
            <p className="entra dato mt-6 text-[0.75rem] text-muted" style={{ '--i': 5 }}>
              Gratis sin plata · Sin descargar nada · Entras con un link
            </p>
          </div>

          {/* El tablero, funcionando de verdad. Tócalo. */}
          <div className="entra-escala lg:pl-2" style={{ '--i': 3 }}>
            <Tablero pike={pike} onAccion={onAccion} onActa={onActa} interactivo compacta />
            <p className="dato mt-3 text-center text-[0.6875rem] text-muted">
              Este tablero es real. Súmale un punto y mira cómo se reordena.
            </p>
          </div>
        </div>
      </Seccion>
    </div>
  )
}

/* ── 3 · El problema ───────────────────────────────────────────── */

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
            Toda apuesta entre amigos{' '}
            <em className="font-medium not-italic text-accent">se muere en el chat.</em>
          </h2>
          <div className="mt-6 max-w-[52ch] space-y-4 text-[1.0625rem] leading-relaxed text-muted">
            <p>
              Alguien lanza el reto. Todo el mundo se prende. Se define una regla más o menos y una
              consecuencia más o menos. Y a los cuatro días nadie se acuerda del marcador, nadie sabe
              si el martes contaba, y el que va perdiendo dice que eso no valía así.
            </p>
            <p className="text-ink">La apuesta no se pierde. Se disuelve.</p>
          </div>
        </div>

        <div className="rounded-[24px] border border-line bg-surface p-4 sm:p-5">
          <p className="dato mb-4 text-[0.6875rem] text-muted">Los del semestre · 6 miembros</p>
          <ul className="m-0 list-none space-y-2.5 p-0">
            {CHAT.map((m, i) => (
              <li
                key={m.texto}
                className={cx('entra flex', m.mio ? 'justify-end' : 'justify-start')}
                style={{ '--i': i, opacity: 1 - i * 0.16 }}
              >
                <span
                  className={cx(
                    'max-w-[80%] rounded-2xl px-3.5 py-2 text-[0.875rem] leading-snug',
                    m.mio ? 'rounded-br-md bg-accent/[.14] text-ink' : 'rounded-bl-md bg-surface-2 text-ink',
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

      <div className="mt-14 grid gap-3 sm:grid-cols-3">
        {CIFRAS.map((c, i) => (
          <Tarjeta key={c.etiqueta} viva className="p-6" style={{ '--i': i }}>
            <p className="h-display text-[clamp(2.4rem,6vw,3.2rem)] text-accent">{c.cifra}</p>
            <p className="mt-2 max-w-[26ch] text-[0.875rem] leading-snug text-muted">{c.etiqueta}</p>
          </Tarjeta>
        ))}
      </div>
    </Seccion>
  )
}

/* ── 4 · El motor ──────────────────────────────────────────────── */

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
    texto: 'Último en pie, el que más, el que menos, el primero en llegar a la meta, o todos o ninguno.',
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

function Motor({ onEntrar }) {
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
        {BLOQUES.map((b, i) => (
          <li key={b.n} className="group border-t border-line pt-5" style={{ '--i': i }}>
            <div className="flex items-baseline gap-3">
              <span className="dato text-[0.75rem] text-accent transition-transform duration-300 group-hover:-translate-y-0.5">
                {b.n}
              </span>
              <h3 className="h-display text-xl">{b.titulo}</h3>
            </div>
            <p className="mt-2.5 max-w-[42ch] text-[0.9375rem] leading-relaxed text-muted">{b.texto}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {b.pastillas.map((p) => (
                <span
                  key={p}
                  className="rounded-full border border-line px-3 py-1 text-[0.75rem] text-muted transition duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:text-ink"
                >
                  {p}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>

      {/* La puerta al armador de verdad. */}
      <div className="relative mt-16 overflow-hidden rounded-[26px] border border-accent/25 p-8 text-center sm:p-12">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(80% 130% at 50% 0%, rgba(255,92,26,.2), transparent 60%)',
          }}
          aria-hidden="true"
        />
        <div className="relative">
          <Eyebrow tono="accent">El armador</Eyebrow>
          <h3 className="h-display mx-auto mt-3 max-w-[20ch] text-[clamp(1.6rem,4vw,2.4rem)]">
            El armador vive adentro. Entra y prueba con tu propio pike.
          </h3>
          <p className="mx-auto mt-4 max-w-[46ch] text-[0.9375rem] text-muted">
            Sin cuenta y sin contraseña: pones tu nombre y ya estás en el tablero.
          </p>
          <Boton tamano="lg" className="mt-7" onClick={onEntrar}>
            Entrar y armar un pike <ArrowRight size={18} className="avanza" />
          </Boton>
        </div>
      </div>
    </Seccion>
  )
}

/* ── 5 · Tipos de pike ─────────────────────────────────────────── */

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
        {TIPOS.map((t, i) => (
          <article
            key={t.pike}
            style={{ '--i': i }}
            className="tarjeta-viva group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[20px] border border-line bg-surface p-5"
          >
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-[.13] transition-opacity duration-500 group-hover:opacity-30"
              style={{
                background: 'radial-gradient(120% 90% at 50% 0%, ' + t.color + ', transparent 70%)',
              }}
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

/* ── 6 · El árbitro ────────────────────────────────────────────── */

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
        {ARBITRO.map((a, i) => (
          <Tarjeta key={a.titulo} viva className="group p-6" style={{ '--i': i }}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft text-accent transition duration-300 group-hover:scale-110">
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

/* ── 7 · Precios ───────────────────────────────────────────────── */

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

function Precios({ onEntrar }) {
  return (
    <Seccion id="precios" className="py-20 sm:py-28">
      <div className="max-w-[42ch]">
        <Eyebrow>Precios</Eyebrow>
        <h2 className="h-display mt-4 text-[clamp(2rem,5.4vw,3.4rem)]">Casi todo es gratis.</h2>
      </div>

      <div className="mt-12 grid gap-3 lg:grid-cols-3">
        {PLANES.map((p, i) => (
          <div
            key={p.nombre}
            style={{ '--i': i }}
            className={cx(
              'tarjeta-viva relative flex flex-col rounded-[20px] border p-6',
              p.destacado ? 'border-accent bg-accent-soft' : 'border-line bg-surface',
            )}
          >
            {p.destacado && (
              <span className="dato absolute -top-2.5 left-6 rounded-full bg-accent px-2.5 py-0.5 text-[0.625rem] uppercase tracking-[0.14em] text-bg">
                La más usada con plata
              </span>
            )}
            <h3 className="h-display text-lg">{p.nombre}</h3>
            <p className="dato mt-4 text-[2.5rem] font-semibold leading-none tabular-nums">
              {p.precio}
            </p>
            <p className="dato mt-2 text-[0.6875rem] text-muted">{p.unidad}</p>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">{p.linea}</p>
            <ul className="mb-6 mt-5 list-none space-y-2 p-0">
              {p.incluye.map((it) => (
                <li key={it} className="flex items-start gap-2.5 text-[0.875rem] text-muted">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {it}
                </li>
              ))}
            </ul>
            <Boton
              className="mt-auto w-full"
              variante={p.destacado ? 'solido' : 'contorno'}
              onClick={onEntrar}
            >
              Entrar y armar un pike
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

/* ── 8 · Preguntas ─────────────────────────────────────────────── */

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
                  className="group flex w-full items-start gap-4 py-5 text-left"
                >
                  <span className="dato mt-1 text-[0.75rem] text-accent">
                    .{String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 text-[1.0625rem] font-medium text-ink transition-transform duration-300 group-hover:translate-x-1">
                    {q.p}
                  </span>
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

/* ── 9 · Cierre ────────────────────────────────────────────────── */

function Cierre({ onEntrar }) {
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
          <Boton tamano="lg" className="mt-9" onClick={onEntrar}>
            Armar un pike <ArrowRight size={18} className="avanza" />
          </Boton>
          <p className="dato mt-6 text-[0.75rem] text-muted">
            Gratis · Sin descargar nada · Sin tarjeta
          </p>
        </div>
      </div>
    </Seccion>
  )
}

/* ── 10 · Pie ──────────────────────────────────────────────────── */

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
                      className="inline-block text-[0.875rem] text-muted transition-all duration-200 hover:translate-x-0.5 hover:text-ink"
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

/* ── la landing ────────────────────────────────────────────────── */

export default function Landing({ onEntrar }) {
  const [pike, setPike] = useState(() => nuevoPike(CONFIG_BASE))
  const [acta, setActa] = useState(false)

  return (
    <>
      <a
        href="#motor"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-bg"
      >
        Saltar al contenido
      </a>
      <Barra onEntrar={onEntrar} />
      <main>
        <Hero
          onEntrar={onEntrar}
          pike={pike}
          onAccion={(a) => setPike((p) => reducirPike(p, a))}
          onActa={() => setActa(true)}
        />
        <Problema />
        <Motor onEntrar={onEntrar} />
        <Tipos />
        <Arbitro />
        <Precios onEntrar={onEntrar} />
        <Faq />
        <Cierre onEntrar={onEntrar} />
      </main>
      <Pie />
      {acta && <Acta pike={pike} onCerrar={() => setActa(false)} />}
    </>
  )
}
