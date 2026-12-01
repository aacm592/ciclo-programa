import LandingMenu from '../components/LandingMenu.vue'
import ListaDirigentes from '../components/configuracion/ListaDirigentes.vue'
import PlanificacionCiclo from '../components/modulo-a/PlanificacionCiclo.vue'
import CronogramaGrid from '../components/modulo-b/CronogramaGrid.vue'
import PlanificacionSemanas from '../components/modulo-c/PlanificacionSemanas.vue'
import EvaluacionReunion from '../components/modulo-c/EvaluacionReunion.vue'

const ir = (vista, label = 'Atrás', variant = 'ghost') => ({
  label,
  variant,
  run: ({ store }) => (store.vistaActual = vista)
})

const ACCION_EXPORTAR = {
  label: 'Exportar',
  variant: 'primary',
  opciones: [
    { label: 'Como PDF', run: ({ abrirModalPDF }) => abrirModalPDF() },
    {
      label: 'Como Excel',
      colorClass: 'text-jade dark:text-jade',
      run: ({ store, exportarExcel }) => exportarExcel(store)
    }
  ]
}

/**
 * Registro declarativo de vistas para App.vue.
 * - card: se envuelve en GlassCard con title/subtitle y acciones (botones o menús con `opciones`)
 * - wrapperClass: clases contenedoras para vistas sin card
 */
export const vistas = {
  landing: { component: LandingMenu },

  dirigentes: { component: ListaDirigentes, wrapperClass: 'max-w-2xl mx-auto' },

  evaluacion: {
    component: EvaluacionReunion,
    card: true,
    title: 'Módulo C.2: Evaluación de Reunión',
    subtitle: 'Revisión de objetivos y cumplimiento',
    acciones: [ir('moduloB'), ACCION_EXPORTAR]
  },

  moduloA: {
    component: PlanificacionCiclo,
    card: true,
    title: 'Módulo A: Planificación del Ciclo',
    subtitle: 'Definición de objetivos y actividades',
    acciones: [
      { label: 'Siguiente: Cronograma', variant: 'primary', run: ({ store }) => store.generarSemanas() }
    ]
  },

  moduloB: {
    component: CronogramaGrid,
    card: true,
    title: 'Módulo B: Cronograma de Actividades',
    subtitle: 'Planificación de reuniones sabatinas',
    acciones: [ir('moduloA'), ir('moduloC', 'Siguiente: Planificar Sábados', 'primary')]
  },

  moduloC: {
    component: PlanificacionSemanas,
    card: true,
    title: 'Módulo C: Planificación Semanal',
    subtitle: 'Diseño del programa para cada sábado',
    acciones: [ir('moduloB'), ACCION_EXPORTAR]
  }
}
