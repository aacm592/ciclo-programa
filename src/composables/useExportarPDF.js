import { useCicloStore } from '../stores/cicloStore'
import { jsPDF } from 'jspdf'
import { generarModuloA, generarModuloB, generarModuloC } from '../utils/pdfBuilders'

/**
 * Composable que proporciona la función para imprimir o exportar la planificación en PDF
 * mediante el diálogo de impresión nativo del navegador (estilizado vía CSS print-only).
 *
 * @returns {() => boolean} Función exportadora que devuelve true si se abrió el diálogo de impresión
 */
export function useExportarPDF() {
  const store = useCicloStore()

  /**
   * Ejecuta la validación y dispara la impresión del documento.
   * @returns {boolean} true si se inició la impresión, false si hubo error de validación
   */
  return function exportarPDF() {
    if (!store.cronograma || store.cronograma.length === 0) {
      alert('Primero debes generar el cronograma en el Módulo B antes de exportar el documento.')
      return false
    }

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'letter'
    })

    generarModuloA(doc, store)
    generarModuloB(doc, store)
    generarModuloC(doc, store)

    const unidad = store.encabezado.tropa || 'Unidad'
    doc.save(`Ciclo_Programa_${unidad}_C${store.encabezado.cicloNumero}.pdf`)
    return true
  }
}
