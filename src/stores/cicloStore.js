import { defineStore } from 'pinia'
import { ref, computed, watch, nextTick } from 'vue'
import {
  CLAVE_ESTADO,
  CLAVE_DIRIGENTES,
  RAMA_DEFAULT,
  MIN_FILAS,
  generarId,
  crearEncabezadoBase,
  crearFilasBase,
  crearAsistenciaBase,
  crearEvaluacionBase,
  crearProgramaBase,
  storage,
  generarSabados
} from './cicloUtils'

export { crearEncabezadoBase, crearFilasBase, crearAsistenciaBase, crearEvaluacionBase, crearProgramaBase }

const normalizarDuraciones = (cronograma) => {
  if (!Array.isArray(cronograma)) return cronograma

  for (const reunion of cronograma) {
    const horario = reunion?.programa?.horario
    if (!Array.isArray(horario)) continue

    for (const fila of horario) {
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
  const ramaInicial = guardado.rama || (guardado.encabezado?.fechaInicio ? RAMA_DEFAULT : '')
  const rama = ref(ramaInicial)
  const encabezado = ref({ ...crearEncabezadoBase(), ...(guardado.encabezado || {}) })
  const diagnosticos = ref(guardado.diagnosticos || crearFilasBase())
  const enfasis = ref(guardado.enfasis || crearFilasBase())
  const juegoDemocratico = ref(guardado.juegoDemocratico || '')
  const actividadesSeleccionadas = ref(guardado.actividadesSeleccionadas || ['', '', ''])
  const cronograma = ref(normalizarDuraciones(guardado.cronograma || []))
  const errorGenerarSemanas = ref('')
  const dirigentes = ref(storage.leer(CLAVE_DIRIGENTES, []))

  // Persistencia automática (solo guarda si existe un ciclo creado o con datos)
  watch(
    [
      encabezado,
      diagnosticos,
      enfasis,
      juegoDemocratico,
      actividadesSeleccionadas,
      cronograma,
      rama
    ],
    () => {
      if (rama.value || encabezado.value.fechaInicio || encabezado.value.fechaFin) {
        storage.escribir(CLAVE_ESTADO, {
          encabezado: encabezado.value,
          diagnosticos: diagnosticos.value,
          enfasis: enfasis.value,
          juegoDemocratico: juegoDemocratico.value,
          actividadesSeleccionadas: actividadesSeleccionadas.value,
          cronograma: cronograma.value,
          rama: rama.value
        })
      }
    },
    { deep: true }
  )

  watch(dirigentes, (val) => storage.escribir(CLAVE_DIRIGENTES, val), { deep: true })

  watch([() => encabezado.value.fechaInicio, () => encabezado.value.fechaFin], ([inicio, fin]) => {
    if (inicio && fin) errorGenerarSemanas.value = ''
  })

  // Getters
  const tieneDatosGuardados = computed(() =>
    Boolean(encabezado.value.fechaInicio && encabezado.value.fechaFin)
  )
  const tieneCicloCreado = computed(() => Boolean(rama.value || tieneDatosGuardados.value))
  const reunionesValidas = computed(() => cronograma.value.filter((s) => !s.cancelado))
  const cumpleMinimoReuniones = computed(() => reunionesValidas.value.length >= 12)

  // Acciones: Colecciones
  const agregarDirigente = (nombre) => {
    const n = typeof nombre === 'string' ? nombre.trim() : ''
    if (n && !dirigentes.value.includes(n)) {
      dirigentes.value.push(n)
      return true
    }
    return false
  }

  const eliminarDirigente = (index) => {
    if (index >= 0 && index < dirigentes.value.length) {
      dirigentes.value.splice(index, 1)
      return true
    }
    return false
  }

  const agregarFila = (refLista) => refLista.value.push({ id: generarId(), texto: '' })
  const eliminarFila = (refLista, id) => {
    if (refLista.value.length > MIN_FILAS) {
      refLista.value = refLista.value.filter((item) => item.id !== id)
    }
  }

  // Acciones: Respaldo Offline (.json)
  const exportarRespaldoJSON = () => {
    const payload = {
      version: 1,
      fechaRespaldo: new Date().toISOString(),
      datos: {
        rama: rama.value,
        encabezado: encabezado.value,
        diagnosticos: diagnosticos.value,
        enfasis: enfasis.value,
        juegoDemocratico: juegoDemocratico.value,
        actividadesSeleccionadas: actividadesSeleccionadas.value,
        cronograma: cronograma.value,
        dirigentes: dirigentes.value
      }
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `respaldo_ciclo_${encabezado.value.tropa || 'unidad'}_c${encabezado.value.cicloNumero}.json`
    document.body.appendChild(a)
    a.click()
    URL.revokeObjectURL(url)
    a.remove()
  }

  const importarRespaldoJSON = (archivo) => {
    return new Promise((resolve, reject) => {
      if (!archivo) return reject(new Error('No se seleccionó ningún archivo.'))
      const lector = new FileReader()
      lector.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result)
          const d = parsed.datos || parsed
          if (!d.encabezado || !Array.isArray(d.cronograma)) {
            return reject(new Error('El archivo no tiene un formato válido de Ciclo de Programa.'))
          }
          rama.value = d.rama || RAMA_DEFAULT
          encabezado.value = { ...crearEncabezadoBase(), ...d.encabezado }
          diagnosticos.value = d.diagnosticos || crearFilasBase()
          enfasis.value = d.enfasis || crearFilasBase()
          juegoDemocratico.value = d.juegoDemocratico || ''
          actividadesSeleccionadas.value = d.actividadesSeleccionadas || ['', '', '']
          cronograma.value = normalizarDuraciones(d.cronograma)
          if (Array.isArray(d.dirigentes)) dirigentes.value = d.dirigentes
          resolve(true)
        } catch {
          reject(new Error('Error al leer el archivo JSON.'))
        }
      }
      lector.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'))
      lector.readAsText(archivo)
    })
  }

  // Acciones: Cronograma y ciclo
  const generarSemanas = () => {
    errorGenerarSemanas.value = ''
    const { semanas, error } = generarSabados(
      encabezado.value.fechaInicio,
      encabezado.value.fechaFin,
      cronograma.value
    )
    if (error) {
      errorGenerarSemanas.value = error
      return false
    }
    cronograma.value = semanas
    vistaActual.value = 'moduloB'
    return true
  }

  const limpiarDatos = (forzar = false) => {
    if (
      forzar ||
      confirm('¿Estás seguro de borrar todos los datos? Esto reiniciará el ciclo desde cero.')
    ) {
      encabezado.value = crearEncabezadoBase()
      diagnosticos.value = crearFilasBase()
      enfasis.value = crearFilasBase()
      juegoDemocratico.value = ''
      actividadesSeleccionadas.value = ['', '', '']
      cronograma.value = []
      rama.value = ''
      vistaActual.value = 'moduloA'
      errorGenerarSemanas.value = ''
      nextTick(() => storage.remover(CLAVE_ESTADO))
    }
  }

  const crearNuevoCiclo = (nuevaRama = RAMA_DEFAULT) => {
    if (tieneDatosGuardados.value) {
      if (
        confirm(
          `Hay datos guardados de un ciclo de ${encabezado.value.fechaInicio} a ${encabezado.value.fechaFin}. ¿Borrar y crear uno nuevo?`
        )
      ) {
        limpiarDatos(true)
      }
    }
    rama.value = nuevaRama
    vistaActual.value = 'moduloA'
  }

  // Navegación
  const nav = (vista) => () => {
    vistaActual.value = vista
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
    tieneDatosGuardados,
    tieneCicloCreado,
    reunionesValidas,
    cumpleMinimoReuniones,
    agregarDirigente,
    eliminarDirigente,
    agregarDiagnostico: () => agregarFila(diagnosticos),
    eliminarDiagnostico: (id) => eliminarFila(diagnosticos, id),
    agregarEnfasis: () => agregarFila(enfasis),
    eliminarEnfasis: (id) => eliminarFila(enfasis, id),
    exportarRespaldoJSON,
    importarRespaldoJSON,
    generarSemanas,
    limpiarDatos,
    crearNuevoCiclo,
    irAModuloA: nav('moduloA'),
    volverModuloA: nav('moduloA'),
    irAModuloB: nav('moduloB'),
    irAModuloC: nav('moduloC'),
    irAEvaluacion: nav('evaluacion'),
    irADirigentes: nav('dirigentes'),
    irALanding: nav('landing')
  }
})
