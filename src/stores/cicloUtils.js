export const CLAVE_ESTADO = 'scout_estado_ciclo'
export const CLAVE_CICLOS = 'scout_ciclos_lista'
export const CLAVE_CICLO_ACTIVO = 'scout_ciclo_activo'
export const CLAVE_DIRIGENTES = 'scout_dirigentes'
export const RAMA_DEFAULT = 'lobatos'
export const MIN_FILAS = 3

const MESES = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE'
]

export const generarId = () => Date.now() + Math.floor(Math.random() * 1000)

/** Fecha en el formato corto de las reuniones: "d-m-aa". */
export const formatearFechaCorta = (fecha) =>
  `${fecha.getDate()}-${fecha.getMonth() + 1}-${String(fecha.getFullYear()).slice(-2)}`

/** Agrupa los sábados por mes; Map conserva el orden cronológico de inserción. */
export const agruparPorMes = (cronograma = []) => {
  const grupos = new Map()
  for (const sabado of cronograma) {
    if (!grupos.has(sabado.mes)) grupos.set(sabado.mes, [])
    grupos.get(sabado.mes).push(sabado)
  }
  return [...grupos].map(([mes, sabados]) => ({ mes, sabados }))
}

/** Responsables de una reunión (lista de dirigentes + "otro") como texto. */
export const formatearResponsables = (programa = {}) =>
  [programa.responsables, programa.responsablesOtro?.trim()].flat().filter(Boolean).join(', ')

export const crearEncabezadoBase = () => ({
  distrito: 'Cochabamba',
  grupo: 'Kairos',
  tropa: '',
  cicloNumero: '',
  fechaInicio: '',
  fechaFin: ''
})

export const crearFilasBase = () => [
  { id: 1, texto: '' },
  { id: 2, texto: '' },
  { id: 3, texto: '' }
]

export const crearEvaluacionBase = () => ({
  cumplePrograma: '',
  cumpleObjetivo: '',
  contribuyeObjetivos: '',
  coherenciaEnfasis: '',
  narrativa: ''
})

export const crearAsistenciaBase = () => ({
  total: 0,
  varones: 0,
  mujeres: 0,
  ultimaReunion: 0,
  nuevos: 0,
  dirigentes: 0
})

const PLANTILLA_HORARIO = [
  { hora: '15:00', duracion: 10, actividad: 'Formación inicial e iza de bandera' },
  { hora: '15:10', duracion: 5,  actividad: 'Canción:' },
  { hora: '15:15', duracion: 20, actividad: 'Juego:' },
  { hora: '15:35', duracion: 30, actividad: 'Módulo formativo:' },
  { hora: '16:05', duracion: 30, actividad: 'Juego:' },
  { hora: '16:35', duracion: 30, actividad: 'Módulo formativo:' },
  { hora: '17:05', duracion: 25, actividad: 'Juego:' },
  { hora: '17:30', duracion: 15, actividad: 'Reflexión del día y cierre de reunión' },
  { hora: '17:45', duracion: 15, actividad: 'Cierre de reunión' }
]

export const crearHorarioBase = () => [
  {
    id: generarId(),
    hora: '15:00',
    duracion: 15,
    actividad: 'Formación inicial',
    materiales: '',
    responsables: '',
    observaciones: ''
  }
]

export const crearPlantillaHorario = () =>
  PLANTILLA_HORARIO.map((f, i) => ({
    id: generarId() + i,
    hora: f.hora,
    duracion: f.duracion,
    actividad: f.actividad,
    materiales: '',
    responsables: '',
    observaciones: ''
  }))

export const esHorarioPlantilla = (horario = []) =>
  Array.isArray(horario) &&
  horario.length === PLANTILLA_HORARIO.length &&
  PLANTILLA_HORARIO.every((esperado, i) => {
    const fila = horario[i]
    return (
      fila?.hora === esperado.hora &&
      Number(fila?.duracion) === esperado.duracion &&
      String(fila?.actividad || '').trim() === esperado.actividad &&
      !String(fila?.materiales || '').trim() &&
      !String(fila?.responsables || '').trim() &&
      !String(fila?.observaciones || '').trim()
    )
  })

export const esHorarioVacio = (horario = []) => {
  if (!Array.isArray(horario) || horario.length === 0) return true
  if (horario.length > 1) return false

  const fila = horario[0]
  const actividad = String(fila?.actividad || '').trim()
  const sinExtras =
    !String(fila?.materiales || '').trim() &&
    !String(fila?.responsables || '').trim() &&
    !String(fila?.observaciones || '').trim()

  return (
    sinExtras &&
    (!actividad || actividad === 'Formación inicial') &&
    (!fila?.hora || fila.hora === '15:00') &&
    (fila?.duracion === '' || fila?.duracion == null || Number(fila.duracion) === 15)
  )
}

const crearProgramaBase = () => ({
  responsables: [],
  responsablesOtro: '',
  objetivo: '',
  horario: crearHorarioBase(),
  nota: '',
  objetivosEducativos: [
    { id: 1, area: '', media: '', tardia: '' },
    { id: 2, area: '', media: '', tardia: '' },
    { id: 3, area: '', media: '', tardia: '' }
  ],
  asistencia: crearAsistenciaBase(),
  evaluacion: crearEvaluacionBase()
})

export const crearCicloBase = (rama = RAMA_DEFAULT) => ({
  id: generarId(),
  rama,
  encabezado: crearEncabezadoBase(),
  diagnosticos: crearFilasBase(),
  enfasis: crearFilasBase(),
  juegoDemocratico: '',
  actividadesSeleccionadas: ['', '', ''],
  usarPlantillaHorario: true,
  cronograma: [],
  actualizadoEn: new Date().toISOString()
})

/**
 * Normaliza y sanea un objeto de ciclo (proveniente de localStorage o de un JSON importado)
 * garantizando que tenga todas las propiedades requeridas por la aplicación.
 */
export const normalizarCiclo = (datos, forzarNuevoId = false) => {
  if (!datos || typeof datos !== 'object') return null

  const ramasValidas = ['lobatos', 'exploradores', 'pioneros', 'rovers']
  const ramaValida = ramasValidas.includes(datos.rama) ? datos.rama : RAMA_DEFAULT
  const base = crearCicloBase(ramaValida)

  const cronogramaNormalizado = Array.isArray(datos.cronograma)
    ? datos.cronograma.map((reunion) => {
        const progBase = crearProgramaBase()
        const progActual = reunion?.programa ?? {}
        const horarioNormalizado = Array.isArray(progActual.horario)
          ? progActual.horario.map((fila) => ({
              ...fila,
              id: fila?.id ?? generarId(),
              duracion: fila?.duracion === '15 min' ? 15 : fila?.duracion ?? 15
            }))
          : progBase.horario

        return {
          ...reunion,
          programa: {
            ...progBase,
            ...progActual,
            horario: horarioNormalizado,
            asistencia: { ...progBase.asistencia, ...(progActual.asistencia ?? {}) },
            evaluacion: { ...progBase.evaluacion, ...(progActual.evaluacion ?? {}) }
          }
        }
      })
    : []

  return {
    ...base,
    ...datos,
    id: forzarNuevoId || !datos.id ? generarId() : datos.id,
    rama: ramaValida,
    encabezado: { ...base.encabezado, ...(datos.encabezado ?? {}) },
    diagnosticos: Array.isArray(datos.diagnosticos) && datos.diagnosticos.length
      ? datos.diagnosticos
      : base.diagnosticos,
    enfasis: Array.isArray(datos.enfasis) && datos.enfasis.length
      ? datos.enfasis
      : base.enfasis,
    actividadesSeleccionadas: Array.isArray(datos.actividadesSeleccionadas)
      ? datos.actividadesSeleccionadas
      : base.actividadesSeleccionadas,
    usarPlantillaHorario: datos.usarPlantillaHorario ?? true,
    cronograma: cronogramaNormalizado,
    actualizadoEn: datos.actualizadoEn || new Date().toISOString()
  }
}

export const storage = {
  leer(clave, porDefecto = null) {
    try {
      const v = localStorage.getItem(clave)
      return v ? JSON.parse(v) : porDefecto
    } catch {
      return porDefecto
    }
  },
  escribir(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor))
    } catch {}
  }
}

export const generarSabados = (fechaInicio, fechaFin, cronogramaPrevio = []) => {
  if (!fechaInicio || !fechaFin)
    return { error: 'Debes definir las fechas de inicio y fin en el encabezado.' }
  const actual = new Date(`${fechaInicio}T12:00:00`)
  const fin = new Date(`${fechaFin}T12:00:00`)

  if (isNaN(actual) || isNaN(fin)) return { error: 'Una de las fechas ingresadas no es válida.' }
  if (actual > fin) return { error: 'La fecha de fin debe ser posterior a la fecha de inicio.' }

  const semanas = []
  while (actual.getDay() !== 6 && actual <= fin) actual.setDate(actual.getDate() + 1)

  while (actual <= fin) {
    const fecha = formatearFechaCorta(actual)
    const existente = cronogramaPrevio.find((s) => s.fecha === fecha)
    const base = crearProgramaBase()

    semanas.push({
      fecha,
      mes: MESES[actual.getMonth()],
      actividad: existente?.actividad ?? '',
      cancelado: existente?.cancelado ?? false,
      motivoCancelacion: existente?.motivoCancelacion ?? '',
      programa: {
        ...base,
        ...(existente?.programa ?? {}),
        asistencia: { ...base.asistencia, ...(existente?.programa?.asistencia ?? {}) },
        evaluacion: { ...base.evaluacion, ...(existente?.programa?.evaluacion ?? {}) }
      }
    })
    actual.setDate(actual.getDate() + 7)
  }

  if (!semanas.length)
    return { error: 'El rango de fechas seleccionado no contiene ningún sábado.' }
  return { semanas }
}
