import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import {
  CLAVE_ESTADO,
  CLAVE_DIRIGENTES,
  RAMA_DEFAULT,
  MIN_FILAS,
  generarId,
  crearEncabezadoBase,
  crearFilasBase,
  storage,
  generarSabados
} from './cicloUtils'

const normalizarDuraciones = (cronograma) => {
  for (const reunion of cronograma) {
    for (const fila of reunion?.programa?.horario ?? []) {
      // Los ciclos antiguos guardaban la duración inicial con la unidad incluida.
      if (fila?.duracion === '15 min') fila.duracion = 15
    }
  }
  return cronograma
}

export const useCicloStore = defineStore('ciclo', () => {
  const guardado = storage.leer(CLAVE_ESTADO) || {}

  // Estado reactivo
  const vistaActual = ref('landing')
  const rama = ref(guardado.rama || (guardado.encabezado?.fechaInicio ? RAMA_DEFAULT : ''))
  const encabezado = ref({ ...crearEncabezadoBase(), ...guardado.encabezado })
  const diagnosticos = ref(guardado.diagnosticos || crearFilasBase())
  const enfasis = ref(guardado.enfasis || crearFilasBase())
  const juegoDemocratico = ref(guardado.juegoDemocratico || '')
  const actividadesSeleccionadas = ref(guardado.actividadesSeleccionadas || ['', '', ''])
  const cronograma = ref(Array.isArray(guardado.cronograma) ? normalizarDuraciones(guardado.cronograma) : [])
  const errorGenerarSemanas = ref('')
  // Set: versiones anteriores permitían nombres repetidos
  const dirigentes = ref([...new Set(storage.leer(CLAVE_DIRIGENTES, []))])

  // Getters
  const tieneDatosGuardados = computed(() =>
    Boolean(encabezado.value.fechaInicio && encabezado.value.fechaFin)
  )
  const tieneCicloCreado = computed(() => Boolean(rama.value || tieneDatosGuardados.value))
  const reunionesValidas = computed(() => cronograma.value.filter((s) => !s.cancelado))

  // Persistencia automática (solo si existe un ciclo creado o con datos)
  watch(
    [encabezado, diagnosticos, enfasis, juegoDemocratico, actividadesSeleccionadas, cronograma, rama],
    () => {
      if (!rama.value && !encabezado.value.fechaInicio && !encabezado.value.fechaFin) return
      storage.escribir(CLAVE_ESTADO, {
        encabezado: encabezado.value,
        diagnosticos: diagnosticos.value,
        enfasis: enfasis.value,
        juegoDemocratico: juegoDemocratico.value,
        actividadesSeleccionadas: actividadesSeleccionadas.value,
        cronograma: cronograma.value,
        rama: rama.value
      })
    },
    { deep: true }
  )

  watch(dirigentes, (val) => storage.escribir(CLAVE_DIRIGENTES, val), { deep: true })

  watch([() => encabezado.value.fechaInicio, () => encabezado.value.fechaFin], ([inicio, fin]) => {
    if (inicio && fin) errorGenerarSemanas.value = ''
  })

  // Acciones
  const agregarDirigente = (nombre) => {
    const n = nombre.trim()
    if (n && !dirigentes.value.includes(n)) dirigentes.value.push(n)
  }

  const eliminarDirigente = (nombre) => {
    dirigentes.value = dirigentes.value.filter((d) => d !== nombre)
    for (const { programa } of cronograma.value) {
      if (!programa) continue
      programa.responsables = (programa.responsables ?? []).filter((r) => r !== nombre)
      for (const fila of programa.horario ?? []) {
        if (!fila.isOtro && fila.responsables === nombre) fila.responsables = ''
      }
    }
  }

  const agregarFila = (lista) => lista.value.push({ id: generarId(), texto: '' })
  const eliminarFila = (lista, id) => {
    if (lista.value.length > MIN_FILAS) lista.value = lista.value.filter((item) => item.id !== id)
  }

  const generarSemanas = () => {
    const { semanas, error } = generarSabados(
      encabezado.value.fechaInicio,
      encabezado.value.fechaFin,
      cronograma.value
    )
    errorGenerarSemanas.value = error || ''
    if (error) return
    cronograma.value = semanas
    vistaActual.value = 'moduloB'
  }

  const crearNuevoCiclo = (nuevaRama) => {
    if (
      tieneDatosGuardados.value &&
      !confirm(
        `Hay datos guardados de un ciclo de ${encabezado.value.fechaInicio} a ${encabezado.value.fechaFin}. ¿Borrar y crear uno nuevo?`
      )
    )
      return
    encabezado.value = crearEncabezadoBase()
    diagnosticos.value = crearFilasBase()
    enfasis.value = crearFilasBase()
    juegoDemocratico.value = ''
    actividadesSeleccionadas.value = ['', '', '']
    cronograma.value = []
    errorGenerarSemanas.value = ''
    rama.value = nuevaRama
    vistaActual.value = 'moduloA'
  }

  return {
    rama,
    encabezado,
    diagnosticos,
    enfasis,
    juegoDemocratico,
    actividadesSeleccionadas,
    vistaActual,
    cronograma,
    errorGenerarSemanas,
    dirigentes,
    tieneCicloCreado,
    reunionesValidas,
    agregarDirigente,
    eliminarDirigente,
    agregarDiagnostico: () => agregarFila(diagnosticos),
    eliminarDiagnostico: (id) => eliminarFila(diagnosticos, id),
    agregarEnfasis: () => agregarFila(enfasis),
    eliminarEnfasis: (id) => eliminarFila(enfasis, id),
    generarSemanas,
    crearNuevoCiclo
  }
})
