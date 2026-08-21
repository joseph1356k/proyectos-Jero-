/**
 * EL TABLERO — el árbitro hecho pantalla.
 *
 * Es un componente controlado: recibe el pike y avisa las acciones hacia
 * arriba. Así el mismo tablero sirve en el hero de la landing y dentro de la
 * consola, sin duplicar el estado.
 */
import { Gavel, Plus, RotateCcw, ScrollText, Trophy, X } from 'lucide-react'
import { derivar, pesos, textoPenitencia } from '../lib/pike.js'
import { Avatar, Boton, PuntoVivo, cx, useCountUp, useGolpe } from '../lib/ui.jsx'

const ALTO_FILA = 62 // px. Fijo: un marcador no cambia de alto al reordenarse.

function FilaJugador({ jugador, indice, lider, formato, interactivo, compacta, onAccion }) {
  const valor = useCountUp(jugador.valor, 380)
  const golpea = useGolpe(jugador.valor)

  return (
    <li
      className="fila-tablero absolute inset-x-0"
      style={{ transform: 'translateY(' + indice * ALTO_FILA + 'px)' }}
    >
      <div
        className={cx(
          'flex h-[54px] items-center gap-3 rounded-2xl border px-3 transition-colors duration-300',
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

        <Avatar
          nombre={jugador.nombre}
          color={jugador.color}
          caido={jugador.caido}
          vos={jugador.vos}
          tamano={compacta ? 30 : 34}
        />

        <div className="min-w-0 flex-1">
          <p
            className={cx(
              'flex items-center gap-1.5 truncate text-[0.9375rem] font-medium',
              jugador.caido ? 'text-muted line-through decoration-out/70' : 'text-ink',
            )}
          >
            {jugador.nombre}
            {jugador.vos && (
              <span className="dato rounded-full bg-white/10 px-1.5 py-px text-[0.5625rem] uppercase tracking-wider text-muted">
                vos
              </span>
            )}
          </p>
          <p className="dato truncate text-[0.6875rem] text-muted">
            {jugador.caido
              ? 'cayó'
              : jugador.disputa
                ? 'en disputa · 2 de 6 votos'
                : lider
                  ? 'va ganando'
                  : 'sigue vivo'}
          </p>
        </div>

        {jugador.disputa && !jugador.caido && (
          <span className="dato hidden rounded-full bg-gold/15 px-2 py-0.5 text-[0.625rem] text-gold sm:inline">
            OBJETADO
          </span>
        )}

        <span
          className={cx(
            'dato inline-block text-right text-lg font-semibold tabular-nums',
            golpea && 'golpe',
            jugador.caido ? 'text-out' : lider ? 'text-win' : 'text-ink',
          )}
        >
          {Math.round(valor)}
          <span className="ml-1 text-[0.625rem] font-normal text-muted">{formato.unidad}</span>
        </span>

        {interactivo && (
          <span className="flex items-center gap-1">
            {jugador.caido ? (
              <BotonFila
                titulo={'El grupo libera a ' + jugador.nombre}
                onClick={() => onAccion({ tipo: 'revivir', id: jugador.id })}
                tono="win"
              >
                <RotateCcw size={14} />
              </BotonFila>
            ) : (
              <>
                <BotonFila
                  titulo={'Objetar el registro de ' + jugador.nombre}
                  onClick={() => onAccion({ tipo: 'objetar', id: jugador.id })}
                  tono="gold"
                  activo={jugador.disputa}
                  soloAncho
                >
                  <Gavel size={14} />
                </BotonFila>
                {formato.cae && (
                  <BotonFila
                    titulo={jugador.nombre + ' falló'}
                    onClick={() => onAccion({ tipo: 'tumbar', id: jugador.id })}
                    tono="out"
                    soloAncho
                  >
                    <X size={14} />
                  </BotonFila>
                )}
                <BotonFila
                  titulo={formato.accion + ' de ' + jugador.nombre}
                  onClick={() => onAccion({ tipo: 'registrar', id: jugador.id })}
                  tono="accent"
                >
                  <Plus size={15} />
                </BotonFila>
              </>
            )}
          </span>
        )}
      </div>
    </li>
  )
}

function BotonFila({ titulo, onClick, tono, activo, soloAncho, children }) {
  const tonos = {
    win: 'hover:border-win/50 hover:text-win',
    gold: 'hover:border-gold/50 hover:text-gold',
    out: 'hover:border-out/50 hover:text-out',
    accent: 'hover:border-accent hover:bg-accent-soft hover:text-accent',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      title={titulo}
      className={cx(
        'h-8 w-8 place-items-center rounded-full border transition duration-200 hover:scale-110 active:scale-95',
        soloAncho ? 'hidden sm:grid' : 'grid',
        activo ? 'border-gold/50 text-gold' : 'border-line text-muted',
        tonos[tono],
      )}
    >
      {children}
      <span className="sr-only">{titulo}</span>
    </button>
  )
}

export default function Tablero({
  pike,
  onAccion,
  interactivo = false,
  compacta = false,
  onActa,
  className,
}) {
  const d = derivar(pike)
  const { config } = pike
  const vacaAnimada = useCountUp(d.vaca, 1100)

  return (
    <div
      className={cx(
        'rounded-[24px] border border-line bg-surface shadow-[0_40px_80px_-40px_rgba(0,0,0,.9)]',
        className,
      )}
    >
      {/* Cabecera: el pike, tal como lo armaron. */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            <PuntoVivo />
            <span className="eyebrow">Pike en curso</span>
          </div>
          <h3 className="h-display truncate text-xl sm:text-2xl">
            {config.nombre || 'Pike sin nombre'}
          </h3>
          <p className="dato mt-1 truncate text-[0.6875rem] text-muted">
            {d.formato.nombre} · {d.regla.nombre}
            {config.queSeCuenta?.trim() ? ' · se cuenta: ' + config.queSeCuenta.trim() : ''}
          </p>
        </div>
        <div className="text-right">
          <p className="dato text-2xl font-semibold tabular-nums sm:text-3xl">{d.duracion.restan}</p>
          <p className="dato text-[0.625rem] text-muted">
            {d.duracion.cierre ? 'noche' : d.duracion.restan === 1 ? 'día restante' : 'días restantes'}
          </p>
        </div>
      </div>

      {/* La vaca. Solo si hay plata de por medio. */}
      {d.apuesta.plata && (
        <div className="flex items-center justify-between gap-3 border-b border-line bg-gold/[.05] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-gold/15 text-gold">
              <Trophy size={14} />
            </span>
            <span className="dato text-[0.6875rem] text-muted">
              {d.apuesta.mensual ? 'Vaca del mes' : 'Vaca congelada'} · {pike.jugadores.length} ×{' '}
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
            {d.cooperativo
              ? 'El grupo entero, o nadie'
              : d.regla.orden === 'asc'
                ? 'De menor a mayor · gana el más bajo'
                : 'De mayor a menor · gana el más alto'}
          </span>
          <span className="dato text-[0.625rem] text-muted">
            {d.vivos.length}/{d.ordenados.length} vivos
          </span>
        </div>
        <ul className="relative list-none p-0" style={{ height: d.ordenados.length * ALTO_FILA - 8 }}>
          {d.ordenados.map((j, i) => (
            <FilaJugador
              key={j.id}
              jugador={j}
              indice={i}
              lider={i === 0 && !j.caido && !d.cooperativo}
              formato={d.formato}
              interactivo={interactivo}
              compacta={compacta}
              onAccion={onAccion}
            />
          ))}
        </ul>
      </div>

      {/* La penitencia firmada el día uno. */}
      {d.apuesta.penitencia && (
        <div className="mx-4 mt-1 flex items-center gap-2.5 rounded-2xl border border-dashed border-line-2 px-3.5 py-2.5 sm:mx-5">
          <ScrollText size={15} className="shrink-0 text-accent" />
          <p className="min-w-0 text-[0.8125rem] text-muted">
            <span className="text-ink">Penitencia firmada:</span>{' '}
            <span className="italic">{textoPenitencia(config)}</span>
          </p>
        </div>
      )}

      {/* La libreta del árbitro: qué acaba de pasar. */}
      {interactivo && (
        <div className="mt-4 border-t border-line px-4 py-3 sm:px-5">
          <p className="eyebrow mb-2">Últimos registros</p>
          <ul className="m-0 list-none space-y-1 p-0" aria-live="polite">
            {pike.registros.length === 0 && (
              <li className="dato text-[0.75rem] text-muted">
                Sin movimientos. Toca «{d.formato.accion}» y mira cómo se reordena.
              </li>
            )}
            {pike.registros.map((r) => (
              <li
                key={r.id}
                className={cx(
                  'dato entra truncate text-[0.75rem]',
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
          <Boton
            onClick={() => onAccion({ tipo: 'registrar', id: pike.jugadores[0].id })}
            className="flex-1 sm:flex-none"
          >
            <Plus size={17} /> {d.formato.accion}
          </Boton>
          <Boton variante="contorno" onClick={onActa}>
            <ScrollText size={16} /> Ver el acta
          </Boton>
          <Boton
            variante="fantasma"
            tamano="sm"
            className="ml-auto"
            onClick={() => onAccion({ tipo: 'reiniciar' })}
          >
            <RotateCcw size={14} /> Reiniciar
          </Boton>
        </div>
      ) : (
        <div className="px-4 pb-4 pt-3 sm:px-5">
          <p className="dato text-[0.6875rem] text-muted">Nadie discute el marcador: está aquí.</p>
        </div>
      )}
    </div>
  )
}
