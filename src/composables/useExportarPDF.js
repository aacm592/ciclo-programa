import { useCicloStore } from '../stores/cicloStore'
import { jsPDF } from 'jspdf'
import { generarModuloA, generarModuloB, generarModuloC } from '../utils/pdfBuilders'
import { PDFDocument } from 'pdf-lib'

/**
 * Composable que proporciona la función para imprimir o exportar la planificación en PDF
 * mediante el diálogo de impresión nativo del navegador (estilizado vía CSS print-only).
 *
 * @returns {() => boolean} Función exportadora que devuelve true si se abrió el diálogo de impresión
 */
export function useExportarPDF() {
  const store = useCicloStore()
  const construirDocModulos = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'letter'
    })
    generarModuloA(doc, store)
    generarModuloB(doc, store)
    generarModuloC(doc, store)
    return doc
  }

  /**
   * Elimina las páginas vacías de muestra del cuadernillo base e inyecta
   * las páginas vectoriales de los Módulos A, B y C respetando su orientación.
   *
   * @param {ArrayBuffer} pdfBaseBuffer - Buffer del cuadernillo IM Nivel II del usuario
   * @param {ArrayBuffer} pdfModulosBuffer - Buffer generado por jsPDF (Módulos A, B y C)
   * @param {number} paginaInicioReemplazo - Número de página (base 1) donde inician las tablas vacías
   * @param {number} cantidadPaginasAEliminar - Cantidad de páginas de muestra a remover
   * @returns {Promise<Uint8Array>} Bytes del PDF final fusionado
   */
  const fusionarConCuadernillo = async (
    pdfBaseBuffer,
    pdfModulosBuffer,
    paginaInicioReemplazo = 6,
    cantidadPaginasAEliminar = 6
  ) => {
    const docBase = await PDFDocument.load(pdfBaseBuffer)
    const docModulos = await PDFDocument.load(pdfModulosBuffer)

    const totalPaginasBase = docBase.getPageCount()
    // Convertir número de página (base 1 para el usuario) a índice (base 0 para pdf-lib)
    const indiceInicio = Math.max(0, Math.min(paginaInicioReemplazo - 1, totalPaginasBase))
    const maxAEliminar = Math.max(0, Math.min(cantidadPaginasAEliminar, totalPaginasBase - indiceInicio))

    // Eliminar de atrás hacia adelante para no desplazar los índices previos
    for (let i = maxAEliminar - 1; i >= 0; i--) {
      docBase.removePage(indiceInicio + i)
    }

    // Copiar e inyectar todas las páginas generadas manteniendo su tamaño y orientación original
    const paginasCopiadas = await docBase.copyPages(docModulos, docModulos.getPageIndices())
    paginasCopiadas.forEach((pagina, idx) => {
      docBase.insertPage(indiceInicio + idx, pagina)
    })

    return await docBase.save()
  }

  /**
   * Orquesta la lectura del archivo PDF del usuario, la fusión y la descarga final.
   */
  const exportarConCuadernillo = async (archivoPdfBase, paginaInicio, cantidadEliminar) => {
    if (!store.cronograma || store.cronograma.length === 0) {
      alert('Primero debes generar el cronograma en el Módulo B antes de exportar el documento.')
      return false
    }
    if (!archivoPdfBase) {
      alert('Debes seleccionar el archivo PDF de tu Cuadernillo IM Nivel II.')
      return false
    }

    const pdfBaseBuffer = await archivoPdfBase.arrayBuffer()
    const pdfModulosBuffer = construirDocModulos().output('arraybuffer')

    const pdfFinalBytes = await fusionarConCuadernillo(
      pdfBaseBuffer,
      pdfModulosBuffer,
      Number(paginaInicio),
      Number(cantidadEliminar)
    )

    const blob = new Blob([pdfFinalBytes], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const unidad = store.encabezado.tropa || 'Unidad'
    a.href = url
    a.download = `Cuadernillo_IM_Nivel_II_${unidad}_C${store.encabezado.cicloNumero}.pdf`
    document.body.appendChild(a)
    a.click()
    URL.revokeObjectURL(url)
    a.remove()
    return true
  }

  /**
   * Ejecuta la validación y dispara la impresión del documento.
   * @returns {boolean} true si se inició la impresión, false si hubo error de validación
   */
  const exportarPDF = () => {
    if (!store.cronograma || store.cronograma.length === 0) {
      alert('Primero debes generar el cronograma en el Módulo B antes de exportar el documento.')
      return false
    }

    const doc = construirDocModulos()
    const unidad = store.encabezado.tropa || 'Unidad'
    doc.save(`Ciclo_Programa_${unidad}_C${store.encabezado.cicloNumero}.pdf`)
    return true
  }

  return {
    exportarPDF,
    fusionarConCuadernillo,
    exportarConCuadernillo
  }
}
