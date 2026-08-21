/**
 * EL ARMADOR — cuatro decisiones, dos minutos.
 *
 * Una pregunta por pantalla, opciones grandes, y a la derecha el pike se va
 * armando en vivo para que nunca haya que recordar qué se eligió antes.
 */
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react'
import {
  APUESTAS,
  DURACIONES,
  FORMATOS,
  MONTO_MAX,
  MONTO_MIN,
  MONTO_PASO,
  PENITENCIAS,
  REGLAS,
  apuestaDe,
  duracionDe,
  formatoDe,
  penitenciaDe,
  pesos,
  reglaDe,
  textoPenitencia,
} from '../lib/pike.js'
import { Boton, Eyebrow, Pastilla, cx, useSecuencia } from '../lib/ui.jsx'

const PASOS = [
  { id: 'nombre', n: '—', titulo: 'El pike', pregunta: '¿Cuál es el pike?' },
  { id: 'formato', n: '01', titulo: 'El formato', pregunta: '¿Qué tipo de pike es?' },
  { id: 'regla', n: '02', titulo: 'Cómo se gana', pregunta: '¿Cómo se decide el ganador?' },
  { id: 'apuesta', n: '03', titulo: 'Qué se pone', pregunta: '¿Qué pone cada uno?' },
  { id: 'penitencia', n: '04', titulo: 'La penitencia', pregunta: '¿Qué le toca al que pierde?' },
]

/* ── una opción grande y tocable ───────────────────────────────── */

function Opcion({ activa, titulo, linea, pie, icono: Icono, atajo, indice, dir, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={activa}
      style={{ '--i': indice }}
      className={cx(
        'group relative w-full rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5',
        dir >= 0 ? 'entra-der' : 'entra-izq',
        activa
          ? 'border-accent bg-accent-soft shadow-[0_16px_36px_-24px_rgba(255,92,26,.9)]'
          : 'border-line bg-surface-2 hover:border-line-2 hover:bg-white/[.05]',
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        {Icono && (
          <span
            className={cx(
              'mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full transition duration-200 group-hover:scale-110',
              activa ? 'bg-accent text-bg' : 'bg-white/[.06] text-muted group-hover:text-ink',
            )}
          >
            <Icono size={16} />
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
        {atajo && (
          <span className="dato hidden rounded border border-line px-1.5 py-0.5 text-[0.625rem] text-muted transition group-hover:border-line-2 group-hover:text-ink sm:block">
            {atajo}
          </span>
        )}
      </div>
    </button>
  )
}

/* ── el pike armándose, en vivo ────────────────────────────────── */

function Resumen({ config, paso }) {
  const formato = formatoDe(config.formato)
  const apuesta = apuestaDe(config.apuesta)
  const vaca = apuesta.plata ? config.monto * formato.jugadores : 0

  const filas = [
    { desde: 1, etiqueta: 'Formato', valor: formato.nombre },
    { desde: 2, etiqueta: 'Se gana', valor: reglaDe(config.regla).nombre },
    { desde: 3, etiqueta: 'Se pone', valor: apuesta.nombre },
    {
      desde: 4,
      etiqueta: 'Penitencia',
      valor: apuesta.penitencia ? textoPenitencia(config) : 'Ninguna',
    },
  ]

  return (
    <aside className="rounded-[22px] border border-line bg-surface p-5">
      <Eyebrow tono="accent">Así va quedando</Eyebrow>
      <h3 className="h-display mt-2.5 break-words text-2xl">
        {config.nombre.trim() || 'Pike sin nombre'}
      </h3>
      <p className="dato mt-1 text-[0.6875rem] text-muted">
        {duracionDe(config.duracion).nombre.toLowerCase()} · {formato.jugadores} personas
      </p>

      <dl className="mt-5 m-0 space-y-0">
        {filas.map((f) => {
          const decidido = paso > f.desde
          return (
            <div
              key={f.etiqueta}
              className="flex items-baseline justify-between gap-3 border-t border-line py-2.5"
            >
              <dt className="dato text-[0.6875rem] uppercase tracking-[0.1em] text-muted">
                {f.etiqueta}
              </dt>
              <dd
                key={f.valor}
                className={cx(
                  'entra m-0 max-w-[62%] truncate text-right text-[0.875rem]',
                  decidido ? 'text-ink' : 'text-muted',
                )}
              >
                {decidido ? f.valor : '—'}
              </dd>
            </div>
          )
        })}
        {apuesta.plata && paso > 3 && (
          <div className="entra flex items-baseline justify-between gap-3 border-t border-line py-2.5">
            <dt className="dato text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Vaca</dt>
            <dd key={vaca} className="dato entra m-0 text-right font-semibold text-gold">
              {pesos(vaca)}
            </dd>
          </div>
        )}
      </dl>

      {config.queSeCuenta?.trim() && (
        <p className="entra mt-4 rounded-xl border border-dashed border-line-2 px-3 py-2 text-[0.8125rem] text-muted">
          Se cuenta: <span className="text-ink">{config.queSeCuenta.trim()}</span>
        </p>
      )}
    </aside>
  )
}

/* ── la carga honesta: dice qué está haciendo ──────────────────── */

function Creando({ config, onListo }) {
  const pasos = useMemo(() => {
    const base = [
      { texto: 'Guardando las reglas del pike…', ms: 520 },
      { texto: 'Firmando la penitencia…', ms: 480 },
      { texto: 'Generando el link de invitación…', ms: 560 },
    ]
    if (apuestaDe(config.apuesta).plata) {
      base.splice(1, 0, { texto: 'Congelando la vaca…', ms: 480 })
    }
    if (!apuestaDe(config.apuesta).penitencia) {
      return base.filter((p) => !p.texto.includes('penitencia'))
    }
    return base
  }, [config.apuesta])

  const indice = useSecuencia(pasos, true, onListo)

  return (
    <div className="grid min-h-[420px] place-items-center px-6 py-16">
      <div className="w-full max-w-[380px] text-center">
        <span className="entra-escala mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-accent">
          <Sparkles size={22} />
        </span>
        <h3 className="h-display mt-6 text-2xl">{config.nombre.trim() || 'Tu pike'}</h3>
        <div className="barra-carga mx-auto mt-6 h-[3px] w-full max-w-[240px] rounded-full" />
        <ul className="mt-6 m-0 list-none space-y-2 p-0" aria-live="polite">
          {pasos.map((p, i) => (
            <li
              key={p.texto}
              className={cx(
                'dato flex items-center justify-center gap-2 text-[0.8125rem] transition-opacity duration-300',
                i < indice ? 'text-muted opacity-60' : i === indice ? 'text-ink' : 'opacity-25',
              )}
            >
              {i < indice ? (
                <Check size={13} className="text-win" />
              ) : (
                <span className="inline-block h-[13px] w-[13px]" />
              )}
              {p.texto}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/* ── el armador ────────────────────────────────────────────────── */

export default function Armador({ configInicial, onCrear, onCancelar }) {
  const [config, setConfig] = useState(configInicial)
  const [paso, setPaso] = useState(0)
  const [dir, setDir] = useState(1)
  const [creando, setCreando] = useState(false)

  const formato = formatoDe(config.formato)
  const apuesta = apuestaDe(config.apuesta)
  const set = (parche) => setConfig((c) => ({ ...c, ...parche }))

  const ir = (siguiente) => {
    setDir(siguiente > paso ? 1 : -1)
    setPaso(Math.max(0, Math.min(PASOS.length - 1, siguiente)))
  }

  const elegirFormato = (f) => {
    set({
      formato: f.id,
      regla: f.reglas.includes(config.regla) ? config.regla : f.reglas[0],
      duracion: f.id === 'noche' ? 'noche' : config.duracion === 'noche' ? 'mes' : config.duracion,
      queSeCuenta: f.campoLibre ? config.queSeCuenta : '',
    })
    ir(2)
  }

  /* Las opciones del paso actual, para poder elegirlas con el teclado. */
  const opcionesActuales = useMemo(() => {
    if (paso === 1) return FORMATOS.map((f) => () => elegirFormato(f))
    if (paso === 2)
      return formato.reglas.map((id) => () => {
        set({ regla: id })
        ir(3)
      })
    if (paso === 3)
      return APUESTAS.map((a) => () => {
        set({ apuesta: a.id })
        ir(4)
      })
    if (paso === 4 && apuesta.penitencia)
      return PENITENCIAS.map((p) => () => set({ penitencia: p.id }))
    return []
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, config.formato, config.apuesta, config.regla, config.duracion, config.queSeCuenta])

  /* Teclado: números para elegir, Enter para avanzar, Escape para volver. */
  useEffect(() => {
    if (creando) return
    const alTeclear = (e) => {
      const enCampo = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        paso === PASOS.length - 1 ? setCreando(true) : ir(paso + 1)
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        paso === 0 ? onCancelar?.() : ir(paso - 1)
        return
      }
      if (enCampo) return
      const n = Number(e.key)
      if (n >= 1 && n <= opcionesActuales.length) {
        e.preventDefault()
        opcionesActuales[n - 1]()
      }
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [paso, opcionesActuales, creando, onCancelar])

  if (creando) {
    return (
      <div className="entra overflow-hidden rounded-[26px] border border-line bg-surface/70">
        <Creando config={config} onListo={() => onCrear(config)} />
      </div>
    )
  }

  const animacion = dir >= 0 ? 'entra-der' : 'entra-izq'

  return (
    <div className="rounded-[26px] border border-line bg-surface/60 p-3 backdrop-blur sm:p-5">
      {/* Cabecera + progreso de las cuatro decisiones. */}
      <div className="mb-5 flex items-center justify-between gap-4 px-1">
        <div>
          <Eyebrow>Armar un pike</Eyebrow>
          <p className="dato mt-1 text-[0.75rem] text-muted">
            Paso {paso === 0 ? '0' : paso} de 4 · dos minutos
          </p>
        </div>
        {onCancelar && (
          <button
            type="button"
            onClick={onCancelar}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition hover:rotate-90 hover:border-line-2 hover:text-ink"
          >
            <X size={16} />
            <span className="sr-only">Cancelar y volver</span>
          </button>
        )}
      </div>

      <div className="mb-6 flex items-center gap-1.5 px-1">
        {PASOS.slice(1).map((p, i) => {
          const n = i + 1
          const hecho = n < paso
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => ir(n)}
              aria-current={n === paso ? 'step' : undefined}
              className={cx('group flex flex-1 flex-col gap-1.5 py-1 text-left', n > paso && 'opacity-45')}
            >
              <span
                className={cx(
                  'h-[3px] w-full rounded-full transition-colors duration-500',
                  n === paso ? 'bg-accent' : hecho ? 'bg-accent/50' : 'bg-white/10',
                )}
              />
              <span
                className={cx(
                  'dato flex items-center gap-1.5 text-[0.625rem] uppercase tracking-[0.12em] transition-colors',
                  n === paso ? 'text-accent' : hecho ? 'text-ink' : 'text-muted',
                )}
              >
                {hecho ? <Check size={11} /> : <span>{p.n}</span>}
                <span className="hidden truncate sm:inline">{p.titulo}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        {/* La pregunta y sus opciones. */}
        <div className="px-1">
          <h2 key={paso} className="h-display entra mb-4 text-[clamp(1.5rem,3.4vw,2rem)]">
            {PASOS[paso].pregunta}
          </h2>

          {/* 00 · Nombre y duración */}
          {paso === 0 && (
            <div className="space-y-3">
              <label className={cx('block rounded-2xl border border-line bg-surface-2 p-4', animacion)}>
                <span className="eyebrow">Nombre del pike</span>
                <input
                  type="text"
                  autoFocus
                  value={config.nombre}
                  onChange={(e) => set({ nombre: e.target.value })}
                  placeholder="Agosto sin excusas"
                  maxLength={40}
                  className="h-display mt-2 w-full border-0 bg-transparent p-0 text-2xl text-ink outline-none placeholder:text-muted sm:text-3xl"
                />
                <span className="mt-2 block text-[0.8125rem] text-muted">
                  Así lo va a ver el grupo cuando le llegue el link.
                </span>
              </label>
              <div
                className={cx('rounded-2xl border border-line bg-surface-2 p-4', animacion)}
                style={{ '--i': 1 }}
              >
                <span className="eyebrow">¿Cuánto dura?</span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {DURACIONES.map((d) => (
                    <Pastilla
                      key={d.id}
                      activa={config.duracion === d.id}
                      onClick={() => set({ duracion: d.id })}
                    >
                      {d.nombre}
                    </Pastilla>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 01 · Formato */}
          {paso === 1 && (
            <div className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2">
                {FORMATOS.map((f, i) => (
                  <Opcion
                    key={f.id}
                    indice={i}
                    dir={dir}
                    atajo={String(i + 1)}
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
                <label className="entra block rounded-2xl border border-dashed border-accent/40 bg-accent-soft p-4">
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

          {/* 02 · Regla de victoria */}
          {paso === 2 && (
            <div className="space-y-2">
              {formato.reglas.map((id, i) => (
                <Opcion
                  key={id}
                  indice={i}
                  dir={dir}
                  atajo={String(i + 1)}
                  activa={config.regla === id}
                  titulo={REGLAS[id].nombre}
                  linea={REGLAS[id].linea}
                  onClick={() => {
                    set({ regla: id })
                    ir(3)
                  }}
                />
              ))}
              <p className="dato px-1 pt-1 text-[0.6875rem] text-muted">
                Solo aparecen las reglas que tienen sentido en «{formato.nombre}».
              </p>
            </div>
          )}

          {/* 03 · La apuesta */}
          {paso === 3 && (
            <div className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2">
                {APUESTAS.map((a, i) => (
                  <Opcion
                    key={a.id}
                    indice={i}
                    dir={dir}
                    atajo={String(i + 1)}
                    activa={config.apuesta === a.id}
                    titulo={a.nombre}
                    linea={a.linea}
                    pie={a.paraQuien}
                    onClick={() => {
                      set({ apuesta: a.id })
                      ir(4)
                    }}
                  />
                ))}
              </div>
              {apuesta.plata && (
                <div className="entra rounded-2xl border border-gold/25 bg-gold/[.05] p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="eyebrow text-gold">Monto por persona</span>
                    <span
                      key={config.monto}
                      className="dato golpe text-lg font-semibold tabular-nums text-gold"
                    >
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
                    className="mt-3 w-full"
                  />
                  <p className="dato mt-2 text-[0.8125rem] text-muted">
                    {formato.jugadores} personas × {pesos(config.monto)} ={' '}
                    <span className="font-semibold text-gold">
                      {pesos(config.monto * formato.jugadores)}
                    </span>{' '}
                    en la vaca
                  </p>
                </div>
              )}
            </div>
          )}

          {/* 04 · La penitencia */}
          {paso === 4 && (
            <div className="space-y-3">
              {apuesta.penitencia ? (
                <>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {PENITENCIAS.map((p, i) => (
                      <Opcion
                        key={p.id}
                        indice={i}
                        dir={dir}
                        atajo={String(i + 1)}
                        activa={config.penitencia === p.id}
                        titulo={p.nombre}
                        linea={p.linea}
                        onClick={() => set({ penitencia: p.id })}
                      />
                    ))}
                  </div>
                  {config.penitencia === 'libre' && (
                    <label className="entra block rounded-2xl border border-dashed border-accent/40 bg-accent-soft p-4">
                      <span className="eyebrow text-accent">Escriban la suya</span>
                      <input
                        type="text"
                        autoFocus
                        value={config.penitenciaLibre}
                        onChange={(e) => set({ penitenciaLibre: e.target.value })}
                        placeholder="El que pierde canta el himno en el parqueadero"
                        maxLength={70}
                        className="mt-1.5 w-full border-0 bg-transparent p-0 text-[0.9375rem] text-ink outline-none placeholder:text-muted"
                      />
                    </label>
                  )}
                  <p className="dato px-1 text-[0.6875rem] text-muted">
                    Se vota hoy y queda cerrada. Nadie la renegocia el último día.
                  </p>
                </>
              ) : (
                <p className="entra rounded-2xl border border-dashed border-line-2 px-4 py-8 text-center text-[0.875rem] text-muted">
                  «{apuesta.nombre}» no lleva penitencia.
                  <br />
                  Al que pierda le queda el acta, que a veces duele más.
                </p>
              )}
            </div>
          )}
        </div>

        <Resumen config={config} paso={paso} />
      </div>

      {/* Barra inferior. */}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line px-1 pt-4">
        <Boton variante="fantasma" tamano="sm" onClick={() => ir(paso - 1)} disabled={paso === 0}>
          <ArrowLeft size={15} className="avanza" /> Atrás
        </Boton>
        <span className="dato ml-auto hidden text-[0.6875rem] text-muted md:block">
          Elige con 1–5 · Enter avanza · Esc vuelve
        </span>
        {paso < PASOS.length - 1 ? (
          <Boton variante="contorno" onClick={() => ir(paso + 1)}>
            Siguiente <ArrowRight size={16} className="avanza" />
          </Boton>
        ) : (
          <Boton onClick={() => setCreando(true)}>
            Crear el pike <ArrowRight size={16} className="avanza" />
          </Boton>
        )}
      </div>
    </div>
  )
}
