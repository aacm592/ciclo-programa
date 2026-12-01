import * as XLSX from 'xlsx'
import { formatearResponsables } from '../stores/cicloUtils'

const textos = (lista, prefijo) => lista.map((item, i) => [`${prefijo}.${i + 1}`, item?.texto ?? item ?? ''])

/** Hoja del Módulo A (datos generales, diagnóstico, énfasis y actividades). */
const crearHojaModuloA = (store) => {
  const enc = store.encabezado
  const filas = [
    ['DIAGNÓSTICO Y ÉNFASIS DEL CICLO DE PROGRAMA'],
    [],
    ['1. DATOS GENERALES DEL CICLO'],
    ['Distrito Scout', enc.distrito],
    ['Grupo Scout', enc.grupo],
    ['Unidad / Rama', enc.tropa || store.rama],
    ['Número de Ciclo', enc.cicloNumero],
    ['Fecha de Inicio', enc.fechaInicio],
    ['Fecha de Conclusión', enc.fechaFin],
    [],
    ['2. DIAGNÓSTICO (Problemas detectados en la unidad)'],
    ...textos(store.diagnosticos, 2),
    [],
    ['3. ÉNFASIS (Acciones y prioridades educativas)'],
    ...textos(store.enfasis, 3),
    [],
    ['4. SELECCIÓN DE ACTIVIDADES (Juego Democrático)'],
    ...(store.juegoDemocratico ? [['Mecánica / Juego', store.juegoDemocratico]] : []),
    ...textos(store.actividadesSeleccionadas, 4)
  ]

  const ws = XLSX.utils.aoa_to_sheet(filas)
  ws['!cols'] = [{ wch: 35 }, { wch: 80 }]
  return ws
}

/** Hoja del Módulo B (cronograma de sábados). */
const crearHojaModuloB = (cronograma) => {
  const filas = [
    ['MÓDULO B: CRONOGRAMA GENERAL DE ACTIVIDADES'],
    [],
    ['Fecha', 'Estado', 'Objetivo / Actividad Principal / Motivo de Cancelación'],
    ...cronograma.map((s) => [
      s.fecha,
      s.cancelado ? 'Cancelada' : 'Activa',
      s.cancelado
        ? s.motivoCancelacion || 'Sin motivo especificado'
        : s.actividad || 'Sin actividad asignada'
    ])
  ]

  const ws = XLSX.utils.aoa_to_sheet(filas)
  ws['!cols'] = [{ wch: 15 }, { wch: 15 }, { wch: 65 }]
  return ws
}

/** Hoja de una reunión activa (Módulo C). */
const crearHojaModuloC = (sabado, numReunion) => {
  const prog = sabado.programa
  const ev = prog.evaluacion ?? {}
  const asist = prog.asistencia ?? {}

  const filas = [
    [`REUNIÓN N° ${numReunion}`],
    ['Fecha:', sabado.fecha],
    ['Responsable(s):', formatearResponsables(prog)],
    ['Objetivo Principal:', prog.objetivo],
    ['Nota Relevante:', prog.nota],
    [],
    ['CRONOGRAMA DETALLADO DE LA ACTIVIDAD'],
    ['Hora', 'Duración (min)', 'Actividad', 'Materiales', 'Responsable(s)', 'Observaciones'],
    ...(prog.horario ?? []).map((f) => [
      f.hora,
      f.duracion,
      f.actividad,
      f.materiales,
      f.responsables,
      f.observaciones
    ]),
    [],
    ['CONTRIBUYE A LOS SIGUIENTES OBJETIVOS EDUCATIVOS'],
    ['Área de Crecimiento', 'Infancia Media', 'Infancia Tardía'],
    ...(prog.objetivosEducativos ?? []).map((o) => [o.area, o.media, o.tardia]),
    [],
    ['EVALUACIÓN DE LA REUNIÓN'],
    ['¿Se cumple el programa?', ev.cumplePrograma],
    ['¿Se cumple el objetivo de la actividad principal?', ev.cumpleObjetivo],
    ['¿Se logra contribuir al desarrollo de los objetivos educativos?', ev.contribuyeObjetivos],
    ['¿Las actividades de la reunión guardaron coherencia con el énfasis?', ev.coherenciaEnfasis],
    ['Evaluación:', ev.narrativa],
    [],
    ['DATOS DE ASISTENCIA'],
    ['Nº de Asistentes', asist.total],
    ['Varones', asist.varones],
    ['Mujeres', asist.mujeres],
    ['Asistentes última reunión', asist.ultimaReunion],
    ['Nuevos', asist.nuevos],
    ['Nº de Dirigentes', asist.dirigentes]
  ]

  const ws = XLSX.utils.aoa_to_sheet(filas)
  ws['!cols'] = [{ wch: 35 }, { wch: 15 }, { wch: 45 }, { wch: 30 }, { wch: 30 }, { wch: 45 }]
  return ws
}

/**
 * Exporta el ciclo completo a .xlsx: Módulo A, Módulo B y una pestaña por reunión activa.
 */
export function exportarExcel(store) {
  if (!store.cronograma.length) {
    alert('No hay datos en el cronograma para exportar.')
    return
  }

  try {
    const libro = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(libro, crearHojaModuloA(store), 'Módulo A')
    XLSX.utils.book_append_sheet(libro, crearHojaModuloB(store.cronograma), 'Módulo B')
    store.reunionesValidas.forEach((sabado, i) =>
      XLSX.utils.book_append_sheet(libro, crearHojaModuloC(sabado, i + 1), `Reunión ${i + 1}`)
    )

    const unidad = (store.encabezado.tropa || store.rama || 'General').replace(/[^a-zA-Z0-9_-]/g, '_')
    XLSX.writeFile(libro, `Ciclo_KAIROS_${unidad}_Ciclo${store.encabezado.cicloNumero || 'export'}.xlsx`)
  } catch (error) {
    console.error('[exportarExcel] Error al generar el archivo Excel:', error)
    alert('Ocurrió un error al generar el archivo Excel. Revisa la consola para más detalles.')
  }
}
