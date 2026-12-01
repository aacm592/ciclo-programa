import { jsPDF } from 'jspdf'
import { PDFDocument } from 'pdf-lib'
import { useCicloStore } from '../stores/cicloStore'
import { generarModuloA, generarModuloB, generarModuloC } from '../utils/pdfBuilders'

/**
 * Exportación a PDF vectorial (jsPDF) de los Módulos A, B y C, sola o insertada
 * en el cuadernillo IM Nivel II del usuario (pdf-lib).
 * App.vue valida que exista cronograma antes de abrir el modal de exportación.
 */
export function useExportarPDF() {
  const store = useCicloStore()
  const sufijo = () => `${store.encabezado.tropa || 'Unidad'}_C${store.encabezado.cicloNumero}.pdf`

  const construirDocModulos = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' })
    generarModuloA(doc, store)
    generarModuloB(doc, store)
    generarModuloC(doc, store)
    return doc
  }

  const exportarPDF = () => construirDocModulos().save(`Ciclo_Programa_${sufijo()}`)

  /**
   * Reemplaza `cantidadEliminar` páginas del cuadernillo, desde `paginaInicio` (base 1),
   * por las páginas generadas, y descarga el resultado.
   */
  const exportarConCuadernillo = async (archivo, paginaInicio, cantidadEliminar) => {
    const docBase = await PDFDocument.load(await archivo.arrayBuffer())
    const docModulos = await PDFDocument.load(construirDocModulos().output('arraybuffer'))

    const total = docBase.getPageCount()
    const inicio = Math.max(0, Math.min(paginaInicio - 1, total))
    const eliminar = Math.max(0, Math.min(cantidadEliminar, total - inicio))

    // De atrás hacia adelante para no desplazar los índices
    for (let i = eliminar - 1; i >= 0; i--) docBase.removePage(inicio + i)

    const paginas = await docBase.copyPages(docModulos, docModulos.getPageIndices())
    paginas.forEach((pagina, i) => docBase.insertPage(inicio + i, pagina))

    const url = URL.createObjectURL(new Blob([await docBase.save()], { type: 'application/pdf' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `Cuadernillo_IM_Nivel_II_${sufijo()}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return { exportarPDF, exportarConCuadernillo }
}
