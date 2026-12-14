import { reactive } from 'vue'
import { useCicloStore } from '../stores/cicloStore'

/**
 * Modal de aviso unificado (sin dirigentes / sin ciclo) y la validación que lo abre.
 */
export function useModalAviso() {
  const store = useCicloStore()
  const modal = reactive({ show: false, titulo: '', texto: '', btnLabel: '', btnHandler: null })

  const cerrarModal = () => {
    modal.show = false
  }
  const abrirModal = (titulo, texto, btnLabel, accion) =>
    Object.assign(modal, {
      show: true,
      titulo,
      texto,
      btnLabel,
      btnHandler: () => {
        cerrarModal()
        accion()
      }
    })

  /**
   * Devuelve true si hay dirigentes y, si se pasa `sinCiclo` ({ btnLabel, accion }), también un ciclo creado.
   * Si falta algo abre el aviso correspondiente.
   */
  const verificarRequisitos = (sinCiclo) => {
    if (!store.dirigentes.length) {
      abrirModal(
        'Sin dirigentes registrados',
        'Aún no tienes dirigentes en tu lista, añádelos con el siguiente botón para poder asignarlos en las reuniones.',
        'Añadir dirigentes',
        () => (store.modalOpcionesAbierto = true)
      )
      return false
    }
    if (sinCiclo && !store.tieneCicloCreado) {
      abrirModal(
        'Sin ciclo creado',
        'Aún no tienes ningún ciclo de programa creado. Crea un nuevo ciclo para comenzar la planificación.',
        sinCiclo.btnLabel,
        sinCiclo.accion
      )
      return false
    }
    return true
  }

  return { modal, cerrarModal, verificarRequisitos }
}
