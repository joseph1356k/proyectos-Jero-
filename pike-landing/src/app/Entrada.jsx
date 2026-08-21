/**
 * EL INGRESO
 *
 * No hay cuentas ni contraseñas: en Pike se entra con un link y un nombre.
 * Esta pantalla es esa puerta, y separa la landing de la consola.
 */
import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Link2 } from 'lucide-react'
import { COLORES, NOMBRES } from '../lib/pike.js'
import { Avatar, Boton, Eyebrow, Logo, cx, useSecuencia } from '../lib/ui.jsx'

const PASOS_CARGA = [
  { texto: 'Verificando el link de invitación…', ms: 520 },
  { texto: 'Buscando tus pikes…', ms: 560 },
  { texto: 'Contando los días que faltan…', ms: 520 },
]

function Cargando({ nombre, onListo }) {
  const indice = useSecuencia(PASOS_CARGA, true, onListo)
  return (
    <div className="entra w-full max-w-[360px] text-center">
      <Logo tamano="lg" className="justify-center" />
      <p className="dato mt-8 text-[0.9375rem] text-ink">Entrando como {nombre}</p>
      <div className="barra-carga mx-auto mt-5 h-[3px] w-full rounded-full" />
      <ul className="mt-6 m-0 list-none space-y-2 p-0" aria-live="polite">
        {PASOS_CARGA.map((p, i) => (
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
  )
}

export default function Entrada({ onEntrar, onVolver }) {
  const [nombre, setNombre] = useState('')
  const [entrando, setEntrando] = useState(false)

  const nombreFinal = useMemo(() => nombre.trim() || NOMBRES[0], [nombre])
  const elegido = NOMBRES.find((n) => n.toLowerCase() === nombre.trim().toLowerCase())

  const enviar = (e) => {
    e.preventDefault()
    setEntrando(true)
  }

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-16">
      {/* Manchas que respiran detrás. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <span
          className="mancha"
          style={{ width: '46rem', height: '34rem', top: '-14rem', left: '-10rem', background: '#FF5C1A' }}
        />
        <span
          className="mancha"
          style={{
            width: '38rem',
            height: '30rem',
            bottom: '-16rem',
            right: '-8rem',
            background: '#BE2882',
            animationDelay: '-8s',
          }}
        />
      </div>

      {onVolver && !entrando && (
        <button
          type="button"
          onClick={onVolver}
          className="entra absolute left-5 top-6 inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[0.8125rem] text-muted transition hover:-translate-x-0.5 hover:border-line-2 hover:text-ink sm:left-8"
        >
          <ArrowLeft size={15} /> Volver
        </button>
      )}

      <div className="relative w-full max-w-[440px]">
        {entrando ? (
          <div className="grid place-items-center">
            <Cargando nombre={nombreFinal} onListo={() => onEntrar(nombreFinal)} />
          </div>
        ) : (
          <form onSubmit={enviar} className="entra-escala">
            <div className="mb-7 text-center">
              <Logo tamano="lg" className="justify-center" />
              <Eyebrow className="mt-6">Sin cuenta · sin contraseña</Eyebrow>
              <h1 className="h-display mt-3 text-[clamp(2rem,6vw,2.75rem)]">Entra al pike.</h1>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
                Aquí no se registra nadie. Pones tu nombre, entras, y el grupo ya te ve en el
                tablero.
              </p>
            </div>

            <div className="rounded-[24px] border border-line bg-surface/80 p-5 backdrop-blur-xl">
              <label className="block">
                <span className="eyebrow">¿Cómo te dicen?</span>
                <input
                  type="text"
                  autoFocus
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder={NOMBRES[0]}
                  maxLength={18}
                  className="h-display mt-2 w-full border-0 border-b border-line bg-transparent px-0 pb-2 text-3xl text-ink outline-none transition-colors placeholder:text-muted focus:border-accent"
                />
              </label>

              <p className="dato mt-5 text-[0.6875rem] uppercase tracking-[0.14em] text-muted">
                O entra como alguien del grupo
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {NOMBRES.map((n, i) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNombre(n)}
                    style={{ '--i': i }}
                    className={cx(
                      'entra flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-[0.8125rem] transition duration-200 hover:-translate-y-0.5',
                      elegido === n
                        ? 'border-accent bg-accent-soft text-ink'
                        : 'border-line text-muted hover:border-line-2 hover:text-ink',
                    )}
                  >
                    <Avatar nombre={n} color={COLORES[i]} tamano={24} />
                    {n}
                  </button>
                ))}
              </div>

              <Boton type="submit" tamano="lg" className="mt-6 w-full">
                Entrar <ArrowRight size={18} className="avanza" />
              </Boton>

              <p className="dato mt-4 flex items-center justify-center gap-1.5 text-center text-[0.6875rem] text-muted">
                <Link2 size={12} />
                Demo. No se guarda nada al cerrar la pestaña.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
