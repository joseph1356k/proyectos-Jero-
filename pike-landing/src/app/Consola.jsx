/**
 * LA CONSOLA — todo lo que pasa después de entrar.
 *
 * Tres vistas y nada más: tus pikes, el pike abierto, y el armador. Sin rutas:
 * el estado vive en memoria, como el resto del demo.
 */
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Copy,
  LogOut,
  Plus,
  ScrollText,
  Trophy,
  Users,
} from 'lucide-react'
import {
  CONFIG_BASE,
  derivar,
  pesos,
  pikeEnCeros,
  pikesDeEjemplo,
  reducirPike,
  textoPenitencia,
} from '../lib/pike.js'
import { Avatar, Boton, Eyebrow, Logo, PuntoVivo, Tarjeta, cx, useCountUp } from '../lib/ui.jsx'
import Tablero from '../componentes/Tablero.jsx'
import Acta from '../componentes/Acta.jsx'
import Armador from '../componentes/Armador.jsx'

const codigoDe = (id) => id.replace('pike-', 'pk') + 'x' + id.length + '7'

/* ── barra superior de la app ──────────────────────────────────── */

function BarraApp({ usuario, vista, onInicio, onSalir }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center gap-4 px-5 sm:px-8">
        <button
          type="button"
          onClick={onInicio}
          className="shrink-0 transition hover:opacity-80"
          aria-label="Ir a tus pikes"
        >
          <Logo />
        </button>
        <span className="dato hidden rounded-full border border-line px-2.5 py-1 text-[0.625rem] uppercase tracking-[0.14em] text-muted sm:inline">
          {vista === 'armar' ? 'Armando' : 'Tus pikes'}
        </span>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 sm:flex">
            <Avatar nombre={usuario} color="#FF5C1A" vos tamano={26} />
            <span className="text-[0.8125rem] text-ink">{usuario}</span>
          </span>
          <Boton variante="fantasma" tamano="sm" onClick={onSalir}>
            <LogOut size={15} /> Salir
          </Boton>
        </div>
      </div>
    </header>
  )
}

/* ── una cifra grande del panel ────────────────────────────────── */

function Cifra({ valor, etiqueta, sufijo = '', tono = 'text-ink', indice }) {
  const n = useCountUp(valor, 1000)
  return (
    <Tarjeta className="entra p-4" style={{ '--i': indice }}>
      <p className={cx('dato text-[1.75rem] font-semibold leading-none tabular-nums', tono)}>
        {Math.round(n).toLocaleString('es-CO')}
        {sufijo}
      </p>
      <p className="mt-2 text-[0.8125rem] leading-snug text-muted">{etiqueta}</p>
    </Tarjeta>
  )
}

/* ── tarjeta de un pike en la lista ────────────────────────────── */

function TarjetaPike({ pike, indice, onAbrir }) {
  const d = derivar(pike)
  const vos = pike.jugadores.find((j) => j.vos)
  const posicion = d.ordenados.findIndex((j) => j.id === vos?.id) + 1

  return (
    <button
      type="button"
      onClick={onAbrir}
      style={{ '--i': indice }}
      className="entra tarjeta-viva group flex w-full flex-col rounded-[20px] border border-line bg-surface p-5 text-left"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <PuntoVivo />
            <span className="dato text-[0.625rem] uppercase tracking-[0.14em] text-muted">
              {d.formato.nombre}
            </span>
          </div>
          <h3 className="h-display truncate text-xl">{pike.config.nombre}</h3>
          <p className="dato mt-1 truncate text-[0.6875rem] text-muted">{d.regla.nombre}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="dato text-xl font-semibold tabular-nums">{d.duracion.restan}</p>
          <p className="dato text-[0.5625rem] uppercase tracking-wider text-muted">
            {d.duracion.restan === 1 ? 'día' : 'días'}
          </p>
        </div>
      </div>

      {/* Los seis, en orden, sin abrir el pike. */}
      <div className="mt-5 flex items-center gap-1.5">
        {d.ordenados.slice(0, 6).map((j, i) => (
          <span
            key={j.id}
            className="transition-transform duration-300"
            style={{ transitionDelay: i * 25 + 'ms' }}
          >
            <Avatar
              nombre={j.nombre}
              color={j.color}
              caido={j.caido}
              vos={j.vos}
              tamano={i === 0 ? 32 : 26}
            />
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="dato truncate text-[0.6875rem] text-muted">
          {d.cooperativo
            ? d.hayCaidos
              ? 'El grupo va cayendo'
              : 'El grupo va cumpliendo'
            : posicion === 1
              ? 'Vas de primero'
              : 'Vas de ' + posicion.toString() + '.º'}
        </span>
        {d.apuesta.plata ? (
          <span className="dato shrink-0 text-[0.8125rem] font-semibold text-gold">
            {pesos(d.vaca)}
          </span>
        ) : (
          <span className="dato shrink-0 truncate text-[0.6875rem] text-accent">
            {d.apuesta.penitencia ? textoPenitencia(pike.config) : 'Solo orgullo'}
          </span>
        )}
      </div>
    </button>
  )
}

/* ── esqueleto mientras «carga» el pike ────────────────────────── */

function EsqueletoTablero() {
  return (
    <div className="rounded-[24px] border border-line bg-surface p-5">
      <div className="esqueleto h-4 w-28 rounded" />
      <div className="esqueleto mt-3 h-7 w-56 rounded" />
      <div className="mt-6 space-y-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="esqueleto h-[54px] rounded-2xl" style={{ animationDelay: i * 90 + 'ms' }} />
        ))}
      </div>
    </div>
  )
}

/* ── barra del link de invitación ──────────────────────────────── */

function Invitacion({ pike, reciente }) {
  const [copiado, setCopiado] = useState(false)
  const enlace = 'pike.app/e/' + codigoDe(pike.id)

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText('https://' + enlace)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <div
      className={cx(
        'entra flex flex-wrap items-center gap-3 rounded-[20px] border p-4',
        reciente ? 'border-accent/40 bg-accent-soft' : 'border-line bg-surface',
      )}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/[.06] text-accent">
        <Users size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[0.9375rem] text-ink">
          {reciente ? '¡Quedó armado! Mándales el link.' : 'Invita a más gente al pike'}
        </p>
        <p className="dato truncate text-[0.75rem] text-muted">{enlace}</p>
      </div>
      <Boton variante={reciente ? 'solido' : 'contorno'} tamano="sm" onClick={copiar}>
        {copiado ? <Check size={15} /> : <Copy size={15} />}
        {copiado ? 'Copiado' : 'Copiar link'}
      </Boton>
    </div>
  )
}

/* ── la consola ────────────────────────────────────────────────── */

export default function Consola({ usuario, onSalir }) {
  const [pikes, setPikes] = useState(() => pikesDeEjemplo(usuario))
  const [vista, setVista] = useState('inicio')
  const [abiertoId, setAbiertoId] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [recienCreado, setRecienCreado] = useState(null)
  const [actaVisible, setActaVisible] = useState(false)

  const abierto = pikes.find((p) => p.id === abiertoId) ?? null

  /* Abrir un pike tarda un instante, como en cualquier app de verdad. */
  useEffect(() => {
    if (vista !== 'pike') return
    setCargando(true)
    const t = setTimeout(() => setCargando(false), 420)
    return () => clearTimeout(t)
  }, [vista, abiertoId])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [vista, abiertoId])

  const resumen = useMemo(() => {
    const derivados = pikes.map(derivar)
    return {
      activos: pikes.length,
      enJuego: derivados.reduce((t, d) => t + d.vaca, 0),
      liderando: derivados.filter((d) => d.ganador?.vos).length,
      mejorRacha: Math.max(0, ...pikes.map((p) => p.jugadores.find((j) => j.vos)?.valor ?? 0)),
    }
  }, [pikes])

  const abrir = (id) => {
    setAbiertoId(id)
    setVista('pike')
  }

  const aplicar = (accion) =>
    setPikes((lista) => lista.map((p) => (p.id === abiertoId ? reducirPike(p, accion) : p)))

  const crear = (config) => {
    const pike = pikeEnCeros(config, usuario)
    setPikes((lista) => [pike, ...lista])
    setRecienCreado(pike.id)
    setAbiertoId(pike.id)
    setVista('pike')
  }

  return (
    <div className="min-h-dvh">
      <BarraApp
        usuario={usuario}
        vista={vista}
        onInicio={() => setVista('inicio')}
        onSalir={onSalir}
      />

      <main className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8 sm:py-12">
        {/* ── Tus pikes ─────────────────────────────────────────── */}
        {vista === 'inicio' && (
          <div key="inicio" className="entra">
            <Eyebrow>Tu consola</Eyebrow>
            <h1 className="h-display mt-3 text-[clamp(2rem,5.4vw,3.2rem)]">
              Hola, {usuario}.<br />
              <span className="text-accent">Tienes {resumen.activos} pikes corriendo.</span>
            </h1>

            <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Cifra indice={0} valor={resumen.activos} etiqueta="pikes activos ahora mismo" />
              <Cifra
                indice={1}
                valor={resumen.mejorRacha}
                etiqueta="tu mejor marca en un pike"
                tono="text-win"
              />
              <Cifra
                indice={2}
                valor={resumen.enJuego}
                etiqueta="en vacas congeladas"
                tono="text-gold"
              />
              <Cifra indice={3} valor={resumen.liderando} etiqueta="pikes en los que vas ganando" />
            </div>

            <div className="mt-10 flex items-end justify-between gap-4">
              <h2 className="h-display text-2xl">Tus pikes</h2>
              <Boton onClick={() => setVista('armar')}>
                <Plus size={17} /> Armar un pike
              </Boton>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pikes.map((p, i) => (
                <TarjetaPike key={p.id} pike={p} indice={i} onAbrir={() => abrir(p.id)} />
              ))}

              {/* La tarjeta que invita a armar otro. */}
              <button
                type="button"
                onClick={() => setVista('armar')}
                style={{ '--i': pikes.length }}
                className="entra respira-borde group grid min-h-[220px] place-items-center rounded-[20px] border border-dashed border-line-2 text-center transition duration-300 hover:bg-white/[.03]"
              >
                <span className="px-6">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent transition duration-300 group-hover:scale-110 group-hover:rotate-90">
                    <Plus size={20} />
                  </span>
                  <span className="mt-4 block text-[0.9375rem] font-medium text-ink">
                    Armar un pike
                  </span>
                  <span className="mt-1 block text-[0.8125rem] text-muted">
                    Cuatro decisiones, dos minutos
                  </span>
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ── El armador ────────────────────────────────────────── */}
        {vista === 'armar' && (
          <div key="armar" className="entra">
            <Armador
              configInicial={{ ...CONFIG_BASE, nombre: '' }}
              onCrear={crear}
              onCancelar={() => setVista('inicio')}
            />
          </div>
        )}

        {/* ── Un pike abierto ───────────────────────────────────── */}
        {vista === 'pike' && abierto && (
          <div key={abierto.id} className="entra">
            <button
              type="button"
              onClick={() => {
                setVista('inicio')
                setRecienCreado(null)
              }}
              className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[0.8125rem] text-muted transition hover:-translate-x-0.5 hover:border-line-2 hover:text-ink"
            >
              <ArrowLeft size={15} /> Tus pikes
            </button>

            <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:items-start">
              <div>
                {cargando ? (
                  <EsqueletoTablero />
                ) : (
                  <Tablero
                    pike={abierto}
                    onAccion={aplicar}
                    interactivo
                    onActa={() => setActaVisible(true)}
                    className="entra"
                  />
                )}
              </div>

              <div className="space-y-3">
                <Invitacion pike={abierto} reciente={recienCreado === abierto.id} />

                <Tarjeta className="entra p-5" style={{ '--i': 1 }}>
                  <Eyebrow>Cómo se juega este</Eyebrow>
                  <dl className="mt-3 m-0 space-y-0 text-[0.875rem]">
                    {[
                      ['Formato', derivar(abierto).formato.nombre],
                      ['Se gana', derivar(abierto).regla.nombre],
                      ['Se pone', derivar(abierto).apuesta.nombre],
                      [
                        'Penitencia',
                        derivar(abierto).apuesta.penitencia
                          ? textoPenitencia(abierto.config)
                          : 'Ninguna',
                      ],
                      ['Duración', derivar(abierto).duracion.nombre],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-baseline justify-between gap-3 border-t border-line py-2"
                      >
                        <dt className="dato text-[0.6875rem] uppercase tracking-[0.1em] text-muted">
                          {k}
                        </dt>
                        <dd className="m-0 max-w-[62%] truncate text-right text-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </Tarjeta>

                <Tarjeta className="entra p-5" style={{ '--i': 2 }}>
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-white/[.06] text-accent">
                      <ScrollText size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.9375rem] text-ink">El acta del cierre</p>
                      <p className="text-[0.8125rem] text-muted">Lista para mandar al grupo</p>
                    </div>
                  </div>
                  <Boton
                    variante="contorno"
                    className="mt-4 w-full"
                    onClick={() => setActaVisible(true)}
                  >
                    <Trophy size={15} /> Ver el acta
                  </Boton>
                </Tarjeta>
              </div>
            </div>
          </div>
        )}
      </main>

      {actaVisible && abierto && (
        <Acta pike={abierto} onCerrar={() => setActaVisible(false)} />
      )}
    </div>
  )
}
