/**
 * EL MOTOR
 *
 * Un pike se arma en cuatro decisiones: formato, regla de victoria, apuesta y
 * penitencia. Todo lo que muestra la app —cuántos juegan, qué se mide, cómo se
 * ordena la tabla, quién paga— sale de aquí, no de la pantalla.
 *
 * Este archivo es puro: datos y funciones. Nada de React.
 */

import { Flame, Plus, Swords, Timer, Users } from 'lucide-react'

/* ── 1 · Formatos ──────────────────────────────────────────────── */

export const FORMATOS = [
  {
    id: 'constancia',
    nombre: 'Constancia',
    linea: 'Sostener algo en el tiempo. El que primero lo rompe, cae.',
    ejemplo: 'Gimnasio 5 veces por semana, todo el mes',
    icono: Flame,
    metrica: 'racha',
    unidad: 'días',
    accion: 'Marcar el día',
    accionCorta: 'Marcar',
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
    accionCorta: 'Sumar',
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
    accionCorta: 'Sumar',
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
    accionCorta: 'Marcar',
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
    accionCorta: 'Sumar',
    reglas: ['el_que_mas', 'el_que_menos', 'primero_en_llegar'],
    cae: false,
    jugadores: 6,
    campoLibre: '¿Qué se cuenta esta noche?',
    ejemploLibre: 'rondas, chistes malos, lo que sea',
  },
]

/* ── 2 · Reglas de victoria ────────────────────────────────────── */

export const REGLAS = {
  ultimo_en_pie: {
    nombre: 'Último en pie',
    linea: 'Van cayendo hasta que queda uno.',
    orden: 'desc',
  },
  el_que_mas: {
    nombre: 'El que más',
    linea: 'Gana el puntaje más alto.',
    orden: 'desc',
  },
  el_que_menos: {
    nombre: 'El que menos',
    linea: 'Se invierte: gana el más bajo.',
    orden: 'asc',
  },
  primero_en_llegar: {
    nombre: 'El primero en llegar',
    linea: 'Carrera hasta una cifra fija.',
    orden: 'desc',
  },
  todos_o_ninguno: {
    nombre: 'Todos o ninguno',
    linea: 'Cooperativo. No hay ganador individual.',
    orden: 'desc',
  },
}

/* ── 3 · Qué se pone ───────────────────────────────────────────── */

export const APUESTAS = [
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

/* ── 4 · Penitencias ───────────────────────────────────────────── */

export const PENITENCIAS = [
  { id: 'cuenta', nombre: 'La cuenta', linea: 'El que pierde invita a comer a todos.' },
  { id: 'chofer', nombre: 'El chofer', linea: 'Recoge y lleva a todos en el próximo plan.' },
  { id: 'foto', nombre: 'La foto', linea: 'Sube a tus historias la foto que elija el grupo.' },
  { id: 'regalo', nombre: 'El regalo', linea: 'Le compras algo al primero, con tope.' },
  { id: 'seca', nombre: 'Ley seca', linea: 'No sales el próximo fin de semana.' },
  { id: 'libre', nombre: 'La libre', linea: 'El grupo escribe la suya.', libre: true },
]

export const DURACIONES = [
  { id: 'noche', nombre: 'Una noche', restan: 1, total: 1, cierre: 'Cierra a las 2:00 a. m.' },
  { id: 'semana', nombre: 'Una semana', restan: 3, total: 7 },
  { id: 'mes', nombre: 'Un mes', restan: 18, total: 30 },
  { id: 'semestre', nombre: 'El semestre', restan: 74, total: 120 },
]

/* ── 5 · La gente ──────────────────────────────────────────────── */

export const NOMBRES = ['Mateo', 'Camila', 'Samuel', 'Valeria', 'Tomás', 'Juanjo']
export const COLORES = ['#FF5C1A', '#5B8DEF', '#34D07F', '#C468E8', '#F2C14E', '#F2637C']

/* Semillas del marcador: fijas, para que el demo siempre arranque igual. */
const SEMILLAS = { racha: [14, 14, 12, 11, 6, 4], puntos: [17, 14, 11, 9, 6, 3] }
const CAIDOS_INICIALES = [4, 5]

export const MONTO_MIN = 10000
export const MONTO_MAX = 200000
export const MONTO_PASO = 5000

/* ── 6 · Búsquedas ─────────────────────────────────────────────── */

export const formatoDe = (id) => FORMATOS.find((f) => f.id === id) ?? FORMATOS[0]
export const apuestaDe = (id) => APUESTAS.find((a) => a.id === id) ?? APUESTAS[0]
export const penitenciaDe = (id) => PENITENCIAS.find((p) => p.id === id) ?? PENITENCIAS[0]
export const duracionDe = (id) => DURACIONES.find((d) => d.id === id) ?? DURACIONES[2]
export const reglaDe = (id) => REGLAS[id] ?? REGLAS.el_que_mas

export const pesos = (n) => '$' + Math.round(n).toLocaleString('es-CO')

export const textoPenitencia = (config) =>
  config.penitencia === 'libre' && config.penitenciaLibre?.trim()
    ? config.penitenciaLibre.trim()
    : penitenciaDe(config.penitencia).nombre

/* ── 7 · Configuración por defecto ─────────────────────────────── */

export const CONFIG_BASE = {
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

/* ── 8 · Crear y mover un pike ─────────────────────────────────── */

let siguienteId = 1

/**
 * Arma un pike nuevo. `nombreUsuario` reemplaza al primer jugador, para que
 * quien entra se vea a sí mismo en el tablero.
 */
export function nuevoPike(config, nombreUsuario = NOMBRES[0]) {
  const formato = formatoDe(config.formato)
  const semilla = SEMILLAS[formato.metrica]
  const nombres = [nombreUsuario, ...NOMBRES.filter((n) => n !== nombreUsuario)]

  return {
    id: 'pike-' + siguienteId++,
    config: { ...config },
    creado: true,
    jugadores: nombres.slice(0, formato.jugadores).map((nombre, i) => ({
      id: 'j' + i,
      nombre,
      color: COLORES[i],
      valor: semilla[i],
      caido: formato.cae && formato.jugadores > 2 && CAIDOS_INICIALES.includes(i),
      disputa: false,
      vos: i === 0,
    })),
    registros: [],
  }
}

/** Un pike recién creado arranca en ceros: nadie ha registrado nada todavía. */
export function pikeEnCeros(config, nombreUsuario) {
  const pike = nuevoPike(config, nombreUsuario)
  return {
    ...pike,
    jugadores: pike.jugadores.map((j) => ({ ...j, valor: 0, caido: false })),
    registros: [{ id: 1, texto: 'El pike quedó abierto. A jugar.', tono: 'win', veces: 1 }],
  }
}

function anotar(registros, texto, tono = 'normal') {
  const ultimo = registros[0]
  // Cinco toques seguidos al mismo botón son una línea, no cinco.
  if (ultimo && ultimo.texto === texto) {
    return [{ ...ultimo, veces: (ultimo.veces ?? 1) + 1 }, ...registros.slice(1)]
  }
  return [{ id: (ultimo?.id ?? 0) + 1, texto, tono, veces: 1 }, ...registros].slice(0, 5)
}

/**
 * Aplica una acción y devuelve el pike nuevo. Acciones:
 * registrar · tumbar · revivir · objetar · reiniciar
 */
export function reducirPike(pike, accion) {
  const formato = formatoDe(pike.config.formato)

  if (accion.tipo === 'reiniciar') {
    const limpio = nuevoPike(pike.config, pike.jugadores[0].nombre)
    return { ...pike, jugadores: limpio.jugadores, registros: anotar([], 'Marcador reiniciado.') }
  }

  const jugador = pike.jugadores.find((j) => j.id === accion.id)
  if (!jugador) return pike

  const mapear = (fn) => pike.jugadores.map((j) => (j.id === accion.id ? fn(j) : j))

  switch (accion.tipo) {
    case 'registrar': {
      if (jugador.caido) return pike
      return {
        ...pike,
        jugadores: mapear((j) => ({ ...j, valor: j.valor + 1, disputa: false, ultimo: true })),
        registros: anotar(
          pike.registros,
          formato.metrica === 'racha'
            ? jugador.nombre + ' marcó el día'
            : jugador.nombre + ' sumó 1 punto',
        ),
      }
    }
    case 'tumbar':
      return {
        ...pike,
        jugadores: mapear((j) => ({ ...j, caido: true, disputa: false })),
        registros: anotar(pike.registros, jugador.nombre + ' cayó. Queda fuera del pike.', 'out'),
      }
    case 'revivir':
      return {
        ...pike,
        jugadores: mapear((j) => ({ ...j, caido: false })),
        registros: anotar(
          pike.registros,
          'El grupo votó: ' + jugador.nombre + ' vuelve al pike.',
          'win',
        ),
      }
    case 'objetar': {
      const abre = !jugador.disputa
      return {
        ...pike,
        jugadores: mapear((j) => ({ ...j, disputa: abre })),
        registros: anotar(
          pike.registros,
          abre
            ? 'Objetaron el último registro de ' + jugador.nombre
            : 'Se retiró la objeción a ' + jugador.nombre,
          abre ? 'aviso' : 'normal',
        ),
      }
    }
    default:
      return pike
  }
}

/* ── 9 · Lo que se puede leer del pike ─────────────────────────── */

/** Todo lo derivado: orden, ganador, vaca, reparto. Nada se guarda dos veces. */
export function derivar(pike) {
  const { config, jugadores } = pike
  const formato = formatoDe(config.formato)
  const regla = reglaDe(config.regla)
  const apuesta = apuestaDe(config.apuesta)
  const duracion = duracionDe(config.duracion)
  const cooperativo = config.regla === 'todos_o_ninguno'

  const signo = regla.orden === 'asc' ? 1 : -1
  const ordenados = [...jugadores].sort((a, b) => {
    if (a.caido !== b.caido) return a.caido ? 1 : -1
    if (a.valor !== b.valor) return signo * (a.valor - b.valor)
    return a.id.localeCompare(b.id)
  })

  const vivos = ordenados.filter((j) => !j.caido)
  const hayCaidos = ordenados.some((j) => j.caido)
  const ganador = cooperativo ? null : (vivos[0] ?? ordenados[0] ?? null)
  const ultimo = cooperativo ? null : (ordenados[ordenados.length - 1] ?? null)

  const vaca = apuesta.plata ? config.monto * jugadores.length : 0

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
    cooperativo,
    ordenados,
    vivos,
    hayCaidos,
    ganador,
    ultimo,
    vaca,
    reparto,
    modoPlata,
  }
}

export const LINEAS_PLATA = {
  reparto: (d) => 'Se reparte entre ' + (d.vivos.length || 1) + ' que quedaron vivos',
  ganador: (d) => 'Se la lleva ' + (d.ganador?.nombre ?? 'el ganador'),
  recupera: () => 'Nadie cayó · cada quien recupera lo suyo',
  devuelta: () => 'Cayó el grupo · la vaca se devuelve completa',
  ninguno: () => '',
}

/* ── 10 · Pikes de ejemplo para la consola ─────────────────────── */

export function pikesDeEjemplo(nombreUsuario) {
  return [
    nuevoPike(CONFIG_BASE, nombreUsuario),
    nuevoPike(
      {
        ...CONFIG_BASE,
        nombre: 'Liga de los jueves',
        formato: 'conteo',
        regla: 'el_que_mas',
        apuesta: 'vaca',
        monto: 20000,
        duracion: 'semestre',
        queSeCuenta: 'goles del fútbol de los jueves',
      },
      nombreUsuario,
    ),
    nuevoPike(
      {
        ...CONFIG_BASE,
        nombre: 'El que menos gasta',
        formato: 'conteo',
        regla: 'el_que_menos',
        apuesta: 'penitencia',
        penitencia: 'foto',
        duracion: 'mes',
        queSeCuenta: 'miles de pesos gastados en rumba',
      },
      nombreUsuario,
    ),
  ]
}
