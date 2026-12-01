import autoTable from 'jspdf-autotable'
import { agruparPorMes, formatearResponsables } from '../stores/cicloUtils'

const COLOR_CUADERNILLO = [128, 53, 13] // #80350D

const CELDA_CABECERA = {
  fontStyle: 'bold',
  fillColor: COLOR_CUADERNILLO,
  textColor: [255, 255, 255]
}

/** Celda con estilo de cabecera; `extra` admite colSpan/rowSpan y estilos adicionales. */
const cab = (content, { styles, ...extra } = {}) => ({
  content,
  styles: { ...CELDA_CABECERA, ...styles },
  ...extra
})
const cabCentrada = (content, extra = {}) => cab(content, { ...extra, styles: { halign: 'center', ...extra.styles } })

const MARGEN_X = 14

const ESTILO_BASE = {
  theme: 'grid',
  margin: { left: MARGEN_X, right: MARGEN_X },
  styles: {
    font: 'helvetica',
    fontSize: 9,
    textColor: [0, 0, 0],
    lineColor: COLOR_CUADERNILLO,
    lineWidth: 0.25,
    cellPadding: 2.5,
    valign: 'top'
  },
  headStyles: { ...CELDA_CABECERA, halign: 'center' }
}

const ESTILO_COMPACTO = {
  ...ESTILO_BASE,
  styles: { ...ESTILO_BASE.styles, fontSize: 8, cellPadding: 1.8 }
}

const debajo = (doc, margen) => doc.lastAutoTable.finalY + margen
const anchoUtil = (doc) => doc.internal.pageSize.getWidth() - MARGEN_X * 2

const formatearFecha = (iso) => {
  if (!iso?.includes('-')) return iso || ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

const formatearListaGuiones = (items = []) =>
  items
    .map((item) => item.texto?.trim())
    .filter(Boolean)
    .map((txt) => `- ${txt}`)
    .join('\n')

/** Encabezado estándar de los Módulos A y B. */
function dibujarEncabezado(doc, encabezado) {
  autoTable(doc, {
    ...ESTILO_BASE,
    startY: 14,
    body: [
      [
        cab('Distrito:'),
        { content: encabezado.distrito || '', colSpan: 2 },
        cab('Grupo:'),
        { content: encabezado.grupo || '', colSpan: 4 }
      ],
      [
        cab('Unidad:'),
        encabezado.tropa || '',
        cab('Ciclo N°:'),
        String(encabezado.cicloNumero ?? ''),
        cab('Inicio de Ciclo:'),
        formatearFecha(encabezado.fechaInicio),
        cab('Fin de Ciclo:'),
        formatearFecha(encabezado.fechaFin)
      ]
    ]
  })
}

/**
 * Módulo A: Diagnóstico, Énfasis y Selección de Actividades
 */
export function generarModuloA(doc, store) {
  dibujarEncabezado(doc, store.encabezado)

  const actividades = store.actividadesSeleccionadas
    .map((a) => a?.trim())
    .filter(Boolean)
    .join('; ')

  const mitad = anchoUtil(doc) / 2
  autoTable(doc, {
    ...ESTILO_BASE,
    startY: debajo(doc, 6),
    columnStyles: { 0: { cellWidth: mitad }, 1: { cellWidth: mitad } },
    body: [
      [cabCentrada('DIAGNÓSTICO'), cabCentrada('ÉNFASIS')],
      [
        { content: formatearListaGuiones(store.diagnosticos) || ' ', styles: { minCellHeight: 45 } },
        { content: formatearListaGuiones(store.enfasis) || ' ', styles: { minCellHeight: 45 } }
      ],
      [cab('Selección de Actividades', { colSpan: 2 })],
      [cab('Juego democrático'), store.juegoDemocratico || ''],
      [cab('Actividades Seleccionadas', { colSpan: 2 })],
      [{ content: actividades || ' ', colSpan: 2, styles: { minCellHeight: 14 } }]
    ]
  })
}

/**
 * Módulo B: Cronograma de Actividades (agrupado por mes en formato matriz ASB)
 */
export function generarModuloB(doc, store) {
  doc.addPage('letter', 'landscape')
  dibujarEncabezado(doc, store.encabezado)

  const grupos = agruparPorMes(store.cronograma)
  const maxSabados = Math.max(5, ...grupos.map((g) => g.sabados.length))

  const filas = grupos.flatMap(({ mes, sabados }) => {
    const filaFechas = [cab('')]
    const filaActividades = [cabCentrada(mes.slice(0, 3), { styles: { valign: 'middle' } })]

    for (let i = 0; i < maxSabados; i++) {
      const s = sabados[i]
      filaFechas.push(s ? cabCentrada(s.fecha) : cab(''))
      filaActividades.push({
        content: s ? (s.cancelado ? s.motivoCancelacion || 'Cancelado' : s.actividad || '') : '',
        styles: {
          minCellHeight: 16,
          ...(s?.cancelado ? { fontStyle: 'italic', textColor: [110, 110, 110] } : {})
        }
      })
    }
    return [filaFechas, filaActividades]
  })

  const anchoSabado = (anchoUtil(doc) - 18) / maxSabados
  const columnStyles = { 0: { cellWidth: 18 } }
  for (let i = 1; i <= maxSabados; i++) columnStyles[i] = { cellWidth: anchoSabado }

  autoTable(doc, {
    ...ESTILO_BASE,
    startY: debajo(doc, 6),
    columnStyles,
    body: filas
  })
}

const valNum = (v) => (v !== undefined && v !== null && v !== '' ? String(v) : '')

const CAMPOS_ASISTENCIA = [
  ['N° de asistentes', 'total'],
  ['Varones', 'varones'],
  ['Mujeres', 'mujeres'],
  ['Asistentes última reu.', 'ultimaReunion'],
  ['Nuevos', 'nuevos'],
  ['N° de dirigentes', 'dirigentes']
]

const PREGUNTAS_EVALUACION = [
  ['¿Se cumplió el programa?', 'cumplePrograma'],
  ['¿Se cumplió el objetivo de la actividad principal?', 'cumpleObjetivo'],
  ['¿Se logró contribuir al desarrollo de los objetivos?', 'contribuyeObjetivos'],
  ['¿Las actividades guardaron coherencia con el énfasis?', 'coherenciaEnfasis']
]

/**
 * Módulo C: Planificación y Evaluación de Reuniones (1 reunión por página horizontal)
 */
export function generarModuloC(doc, store) {
  store.reunionesValidas.forEach((reunion, index) => {
    doc.addPage('letter', 'landscape')

    const prog = reunion.programa || {}
    const asist = prog.asistencia || {}
    const evalR = prog.evaluacion || {}
    const objs = prog.objetivosEducativos || []

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('PLANIFICACIÓN DE REUNIONES', 14, 12)

    // 1. Encabezado de reunión
    autoTable(doc, {
      ...ESTILO_COMPACTO,
      startY: 15,
      body: [
        [
          cab('Grupo'),
          store.encabezado.grupo || '',
          cab('Unidad'),
          store.encabezado.tropa || '',
          cab('Fecha'),
          reunion.fecha || '',
          cab('N° de reunión'),
          String(index + 1)
        ],
        [cab('Responsables'), { content: formatearResponsables(prog), colSpan: 7 }],
        [cab('Objetivo de la reunión'), { content: prog.objetivo || '', colSpan: 7 }]
      ]
    })

    // 2. Horario + Nota
    autoTable(doc, {
      ...ESTILO_COMPACTO,
      startY: debajo(doc, 2),
      head: [['Hora', 'Dur.', 'Actividad', 'Materiales', 'Responsables', 'Observaciones']],
      columnStyles: {
        0: { cellWidth: 18, halign: 'center' },
        1: { cellWidth: 16, halign: 'center' },
        2: { cellWidth: 68 },
        3: { cellWidth: 50 },
        4: { cellWidth: 38 },
        5: { cellWidth: 'auto' }
      },
      body: [
        ...(prog.horario || []).map((f) => [
          f.hora || '',
          f.duracion ? `${f.duracion} min` : '',
          f.actividad || '',
          f.materiales || '',
          f.responsables || '',
          f.observaciones || ''
        ]),
        [cab('Nota:'), { content: prog.nota || '', colSpan: 5 }]
      ]
    })

    // 3. Objetivos Educativos + Asistencia: cada objetivo (rowSpan 2) ocupa dos filas de asistencia
    const filasObjetivos = CAMPOS_ASISTENCIA.map(([etiqueta, clave], i) => {
      const asistencia = [cab(etiqueta), valNum(asist[clave])]
      if (i % 2) return asistencia
      const n = i / 2
      const obj = objs[n] || {}
      return [
        { content: `${n + 1}.- ${obj.media || ''}`, rowSpan: 2 },
        { content: obj.area || '', rowSpan: 2 },
        { content: `${n + 1}.- ${obj.tardia || ''}`, rowSpan: 2 },
        ...asistencia
      ]
    })

    autoTable(doc, {
      ...ESTILO_COMPACTO,
      startY: debajo(doc, 2),
      columnStyles: {
        0: { cellWidth: 78 },
        1: { cellWidth: 28, halign: 'center', valign: 'middle' },
        2: { cellWidth: 78 },
        3: { cellWidth: 44 },
        4: { cellWidth: 'auto', halign: 'center' }
      },
      body: [
        [
          {
            content: 'Contribuye al logro de los siguientes objetivos educativos',
            colSpan: 5,
            styles: { fontStyle: 'bold', halign: 'center' }
          }
        ],
        [
          cabCentrada('Infancia Media / Pre Adolescencia / Pioneros / Rovers'),
          cabCentrada('Áreas'),
          cabCentrada('Infancia Tardía / Adolescencia'),
          cabCentrada('Asistencia', { colSpan: 2 })
        ],
        ...filasObjetivos
      ]
    })

    // 4. Evaluación de la Reunión
    autoTable(doc, {
      ...ESTILO_COMPACTO,
      startY: debajo(doc, 2),
      columnStyles: {
        0: { cellWidth: 85 },
        1: { cellWidth: 28, halign: 'center' },
        2: { cellWidth: 'auto' }
      },
      body: [
        [cab('Evaluación de la Reunión', { colSpan: 3 })],
        ...PREGUNTAS_EVALUACION.map(([pregunta, clave], i) => [
          cab(pregunta),
          evalR[clave] || 'Si / No / Parcial',
          ...(i === 0 ? [{ content: `Evaluación:\n${evalR.narrativa || ''}`, rowSpan: 4 }] : [])
        ])
      ]
    })
  })
}
