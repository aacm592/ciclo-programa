import autoTable from 'jspdf-autotable'

export const ESTILO_BASE_ASB = {
  theme: 'grid',
  styles: {
    font: 'helvetica',
    fontSize: 9,
    textColor: [0, 0, 0],
    lineColor: [0, 0, 0],
    lineWidth: 0.25,
    cellPadding: 2.5,
    valign: 'top'
  },
  headStyles: {
    fillColor: [235, 235, 235],
    textColor: [0, 0, 0],
    fontStyle: 'bold',
    halign: 'center'
  }
}

const formatearFecha = (iso) => {
  if (!iso || !iso.includes('-')) return iso || ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

const formatearListaGuiones = (items = []) =>
  items
    .map((item) => item.texto?.trim())
    .filter(Boolean)
    .map((txt) => `- ${txt}`)
    .join('\n')

/**
 * Genera el bloque de encabezado estándar usado en Módulo A y Módulo B.
 */
export function dibujarEncabezadoASB(doc, encabezado, startY = 14) {
  autoTable(doc, {
    ...ESTILO_BASE_ASB,
    startY,
    body: [
      [
        { content: 'Distrito:', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
        { content: encabezado.distrito || '', colSpan: 2 },
        { content: 'Grupo:', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
        { content: encabezado.grupo || '', colSpan: 4 }
      ],
      [
        { content: 'Unidad:', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
        encabezado.tropa || '',
        { content: 'Ciclo N°:', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
        String(encabezado.cicloNumero ?? ''),
        { content: 'Inicio de Ciclo:', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
        formatearFecha(encabezado.fechaInicio),
        { content: 'Fin de Ciclo:', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
        formatearFecha(encabezado.fechaFin)
      ]
    ]
  })
}

/**
 * Módulo A: Diagnóstico, Énfasis y Selección de Actividades
 */
export function generarModuloA(doc, store) {
  dibujarEncabezadoASB(doc, store.encabezado, 14)

  const diagnosticoTexto = formatearListaGuiones(store.diagnosticos)
  const enfasisTexto = formatearListaGuiones(store.enfasis)
  const actividadesTexto = (store.actividadesSeleccionadas || [])
    .map((a) => a?.trim())
    .filter(Boolean)
    .join('; ')

  autoTable(doc, {
    ...ESTILO_BASE_ASB,
    startY: doc.lastAutoTable.finalY + 6,
    columnStyles: {
      0: { cellWidth: '50%' },
      1: { cellWidth: '50%' }
    },
    body: [
      [
        { content: 'DIAGNÓSTICO', styles: { fontStyle: 'bold', halign: 'center', fillColor: [235, 235, 235] } },
        { content: 'ÉNFASIS', styles: { fontStyle: 'bold', halign: 'center', fillColor: [235, 235, 235] } }
      ],
      [
        { content: diagnosticoTexto || ' ', styles: { minCellHeight: 45 } },
        { content: enfasisTexto || ' ', styles: { minCellHeight: 45 } }
      ],
      [
        { content: 'Selección de Actividades', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [235, 235, 235] } }
      ],
      [
        { content: 'Juego democrático', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
        { content: store.juegoDemocratico || '' }
      ],
      [
        { content: 'Actividades Seleccionadas', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [235, 235, 235] } }
      ],
      [
        { content: actividadesTexto || ' ', colSpan: 2, styles: { minCellHeight: 14 } }
      ]
    ]
  })
}

/**
 * Módulo B: Cronograma de Actividades (agrupado por mes en formato matriz ASB)
 */
export function generarModuloB(doc, store) {
  doc.addPage('letter', 'landscape')
  dibujarEncabezadoASB(doc, store.encabezado, 14)

  // Agrupar sábados por mes respetando el orden cronológico
  const grupos = []
  ;(store.cronograma || []).forEach((sabado) => {
    let grupo = grupos.find((g) => g.mes === sabado.mes)
    if (!grupo) {
      grupo = { mes: sabado.mes, sabados: [] }
      grupos.push(grupo)
    }
    grupo.sabados.push(sabado)
  })

  const maxSabados = Math.max(5, ...grupos.map((g) => g.sabados.length))
  const filas = []

  grupos.forEach((grupo) => {
    const filaFechas = [{ content: '', styles: { fillColor: [245, 245, 245] } }]
    const filaActividades = [
      {
        content: grupo.mes.slice(0, 3),
        styles: { fontStyle: 'bold', halign: 'center', valign: 'middle', fillColor: [235, 235, 235] }
      }
    ]

    for (let i = 0; i < maxSabados; i++) {
      const s = grupo.sabados[i]
      if (s) {
        filaFechas.push({
          content: s.fecha,
          styles: { fontStyle: 'bold', halign: 'center', fillColor: [245, 245, 245] }
        })
        filaActividades.push({
          content: s.cancelado ? (s.motivoCancelacion || 'Cancelado') : (s.actividad || ''),
          styles: {
            minCellHeight: 16,
            ...(s.cancelado ? { fontStyle: 'italic', textColor: [110, 110, 110] } : {})
          }
        })
      } else {
        filaFechas.push({ content: '', styles: { fillColor: [245, 245, 245] } })
        filaActividades.push({ content: '', styles: { minCellHeight: 16 } })
      }
    }

    filas.push(filaFechas, filaActividades)
  })

  autoTable(doc, {
    ...ESTILO_BASE_ASB,
    startY: doc.lastAutoTable.finalY + 6,
    columnStyles: { 0: { cellWidth: 18 } },
    body: filas
  })
}

const formatearResponsables = (programa = {}) => {
  const lista = Array.isArray(programa.responsables)
    ? [...programa.responsables]
    : programa.responsables
      ? [programa.responsables]
      : []
  if (programa.responsablesOtro?.trim()) lista.push(programa.responsablesOtro.trim())
  return lista.join(', ')
}

/**
 * Módulo C: Planificación y Evaluación de Reuniones (1 reunión por página horizontal)
 */
export function generarModuloC(doc, store) {
  const estiloCompacto = {
    ...ESTILO_BASE_ASB,
    styles: {
      ...ESTILO_BASE_ASB.styles,
      fontSize: 8,
      cellPadding: 1.8
    }
  }

  ;(store.reunionesValidas || []).forEach((reunion, index) => {
    doc.addPage('letter', 'landscape')

    const prog = reunion.programa || {}
    const asist = prog.asistencia || {}
    const evalR = prog.evaluacion || {}
    const objs = prog.objetivosEducativos || []

    // Título superior
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('PLANIFICACIÓN DE REUNIONES', 14, 12)

    // 1. Encabezado de reunión
    autoTable(doc, {
      ...estiloCompacto,
      startY: 15,
      body: [
        [
          { content: 'Grupo', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
          store.encabezado.grupo || '',
          { content: 'Unidad', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
          store.encabezado.tropa || '',
          { content: 'Fecha', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
          reunion.fecha || '',
          { content: 'N° de reunión', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
          String(index + 1)
        ],
        [
          { content: 'Responsables', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
          { content: formatearResponsables(prog), colSpan: 7 }
        ],
        [
          { content: 'Objetivo de la reunión', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
          { content: prog.objetivo || '', colSpan: 7 }
        ]
      ]
    })

    // 2. Tabla de Horario + Nota
    const filasHorario = (prog.horario || []).map((f) => [
      f.hora || '',
      f.duracion ? `${f.duracion} min` : '',
      f.actividad || '',
      f.materiales || '',
      f.responsables || '',
      f.observaciones || ''
    ])

    filasHorario.push([
      { content: 'Nota:', styles: { fontStyle: 'bold', fillColor: [245, 245, 245] } },
      { content: prog.nota || '', colSpan: 5 }
    ])

    autoTable(doc, {
      ...estiloCompacto,
      startY: doc.lastAutoTable.finalY + 2,
      head: [['Hora', 'Dur.', 'Actividad', 'Materiales', 'Responsables', 'Observaciones']],
      columnStyles: {
        0: { cellWidth: 18, halign: 'center' },
        1: { cellWidth: 16, halign: 'center' },
        2: { cellWidth: 68 },
        3: { cellWidth: 50 },
        4: { cellWidth: 38 },
        5: { cellWidth: 'auto' }
      },
      body: filasHorario
    })

    // 3. Objetivos Educativos + Asistencia (6 filas enlazadas con rowSpan: 2)
    const obj = (i) => objs[i] || { area: '', media: '', tardia: '' }
    const valNum = (v) => (v !== undefined && v !== null && v !== '' ? String(v) : '')

    autoTable(doc, {
      ...estiloCompacto,
      startY: doc.lastAutoTable.finalY + 2,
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
            styles: { fontStyle: 'bold', fillColor: [235, 235, 235] }
          }
        ],
        [
          { content: 'Infancia Media / Pre Adolescencia / Pioneros / Rovers', styles: { fontStyle: 'bold', halign: 'center', fillColor: [245, 245, 245] } },
          { content: 'Áreas', styles: { fontStyle: 'bold', halign: 'center', fillColor: [245, 245, 245] } },
          { content: 'Infancia Tardía / Adolescencia', styles: { fontStyle: 'bold', halign: 'center', fillColor: [245, 245, 245] } },
          { content: 'Asistencia', colSpan: 2, styles: { fontStyle: 'bold', halign: 'center', fillColor: [245, 245, 245] } }
        ],
        [
          { content: `1.- ${obj(0).media || ''}`, rowSpan: 2 },
          { content: obj(0).area || '', rowSpan: 2 },
          { content: `1.- ${obj(0).tardia || ''}`, rowSpan: 2 },
          { content: 'N° de asistentes', styles: { fontStyle: 'bold' } },
          valNum(asist.total)
        ],
        [
          { content: 'Varones', styles: { fontStyle: 'bold' } },
          valNum(asist.varones)
        ],
        [
          { content: `2.- ${obj(1).media || ''}`, rowSpan: 2 },
          { content: obj(1).area || '', rowSpan: 2 },
          { content: `2.- ${obj(1).tardia || ''}`, rowSpan: 2 },
          { content: 'Mujeres', styles: { fontStyle: 'bold' } },
          valNum(asist.mujeres)
        ],
        [
          { content: 'Asistentes última reu.', styles: { fontStyle: 'bold' } },
          valNum(asist.ultimaReunion)
        ],
        [
          { content: `3.- ${obj(2).media || ''}`, rowSpan: 2 },
          { content: obj(2).area || '', rowSpan: 2 },
          { content: `3.- ${obj(2).tardia || ''}`, rowSpan: 2 },
          { content: 'Nuevos', styles: { fontStyle: 'bold' } },
          valNum(asist.nuevos)
        ],
        [
          { content: 'N° de dirigentes', styles: { fontStyle: 'bold' } },
          valNum(asist.dirigentes)
        ]
      ]
    })

    // 4. Evaluación de la Reunión
    autoTable(doc, {
      ...estiloCompacto,
      startY: doc.lastAutoTable.finalY + 2,
      columnStyles: {
        0: { cellWidth: 85 },
        1: { cellWidth: 28, halign: 'center' },
        2: { cellWidth: 'auto' }
      },
      body: [
        [
          {
            content: 'Evaluación de la Reunión',
            colSpan: 3,
            styles: { fontStyle: 'bold', fillColor: [235, 235, 235] }
          }
        ],
        [
          { content: '¿Se cumplió el programa?', styles: { fontStyle: 'bold' } },
          evalR.cumplePrograma || 'Si / No / Parcial',
          {
            content: `Evaluación:\n${evalR.narrativa || ''}`,
            rowSpan: 4
          }
        ],
        [
          { content: '¿Se cumplió el objetivo de la actividad principal?', styles: { fontStyle: 'bold' } },
          evalR.cumpleObjetivo || 'Si / No / Parcial'
        ],
        [
          { content: '¿Se logró contribuir al desarrollo de los objetivos?', styles: { fontStyle: 'bold' } },
          evalR.contribuyeObjetivos || 'Si / No / Parcial'
        ],
        [
          { content: '¿Las actividades guardaron coherencia con el énfasis?', styles: { fontStyle: 'bold' } },
          evalR.coherenciaEnfasis || 'Si / No / Parcial'
        ]
      ]
    })
  })
}