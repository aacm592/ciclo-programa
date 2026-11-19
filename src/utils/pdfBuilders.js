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