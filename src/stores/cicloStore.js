import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref, computed, watch, nextTick } from 'vue'
import {
  CLAVE_ESTADO,
  CLAVE_CICLOS,
  CLAVE_CICLO_ACTIVO,
  CLAVE_DIRIGENTES,
  RAMA_DEFAULT,
  MIN_FILAS,
  generarId,
  crearEncabezadoBase,
  crearFilasBase,
  crearHorarioBase,
  crearCicloBase,
  normalizarCiclo,
  storage,
  generarSabados,
  crearPlantillaHorario,
  esHorarioPlantilla,
  esHorarioVacio
} from './cicloUtils'

const clonar = (valor) => JSON.parse(JSON.stringify(valor))

const cargarCiclosIniciales = () => {
  const lista = storage.leer(CLAVE_CICLOS)
  if (Array.isArray(lista)) return lista.map((c) => normalizarCiclo(c)).filter(Boolean)

  // Migración automática desde el formato antiguo de un solo ciclo
  const antiguo = storage.leer(CLAVE_ESTADO)
  if (antiguo && (antiguo.rama || antiguo.encabezado?.fechaInicio || antiguo.encabezado?.fechaFin)) {
    const migrado = normalizarCiclo(antiguo)
    if (migrado) {
      storage.escribir(CLAVE_CICLOS, [migrado])
      storage.escribir(CLAVE_CICLO_ACTIVO, migrado.id)
      return [migrado]
    }
  }
  return []
}

const crearDirigentesBase = () => ({
  lobatos: [],
  exploradores: [],
  pioneros: [],
  rovers: []
})

const cargarDirigentesPorRama = (ramaInicial) => {
  const guardado = storage.leer(CLAVE_DIRIGENTES)
  const base = crearDirigentesBase()

  // Migración desde el formato antiguo (array plano)
  if (Array.isArray(guardado)) {
    const destino = ramaInicial && base[ramaInicial] ? ramaInicial : RAMA_DEFAULT
    base[destino] = [...new Set(guardado)]
    storage.escribir(CLAVE_DIRIGENTES, base)
    return base
  }

  if (guardado && typeof guardado === 'object') {
    for (const key of Object.keys(base)) {
      if (Array.isArray(guardado[key])) base[key] = [...new Set(guardado[key])]
    }
  }
  return base
}


export const useCicloStore = defineStore('ciclo', () => {
  const ciclos = ref(cargarCiclosIniciales())
  const idGuardado = storage.leer(CLAVE_CICLO_ACTIVO)
  const inicial = ciclos.value.find((c) => c.id === idGuardado) ?? ciclos.value[0] ?? null
  let cargandoCiclo = false
  // Estado reactivo
  const vistaActual = ref('landing')
  const modalOpcionesAbierto = ref(false)
  const cicloActivoId = ref(inicial?.id ?? null)
  const rama = ref(inicial?.rama ?? '')
  const encabezado = ref(inicial ? clonar(inicial.encabezado) : crearEncabezadoBase())
  const diagnosticos = ref(inicial ? clonar(inicial.diagnosticos) : crearFilasBase())
  const enfasis = ref(inicial ? clonar(inicial.enfasis) : crearFilasBase())
  const juegoDemocratico = ref(inicial?.juegoDemocratico ?? '')
  const actividadesSeleccionadas = ref(inicial ? clonar(inicial.actividadesSeleccionadas) : ['', '', ''])
  const cronograma = ref(inicial ? clonar(inicial.cronograma) : [])
  const errorGenerarSemanas = ref('')
  const usarPlantillaHorario = ref(inicial?.usarPlantillaHorario ?? true)
  const fechaInvalida = ref(false)
  const ERROR_FECHA_INVALIDA = 'La fecha ingresada no existe en el calendario (verifica el día del mes).'
  // Set: versiones anteriores permitían nombres repetidos
  const dirigentesPorRama = ref(cargarDirigentesPorRama(inicial?.rama))
  const dirigentes = computed(() =>
    rama.value
      ? (dirigentesPorRama.value[rama.value] ?? [])
      : Object.values(dirigentesPorRama.value).flat()
  )


  // Getters
  const cicloActivo = computed(() => ciclos.value.find((c) => c.id === cicloActivoId.value) ?? null)
  const tieneCicloCreado = computed(() => ciclos.value.length > 0)
  const reunionesValidas = computed(() => cronograma.value.filter((s) => !s.cancelado))

  // Persistencia automática (solo si existe un ciclo creado o con datos)
  watch(
    [encabezado, diagnosticos, enfasis, juegoDemocratico, actividadesSeleccionadas, cronograma, rama, usarPlantillaHorario],
    () => {
      if (cargandoCiclo || !cicloActivoId.value) return
      const idx = ciclos.value.findIndex((c) => c.id === cicloActivoId.value)
      if (idx === -1) return

      ciclos.value[idx] = {
        ...ciclos.value[idx],
        rama: rama.value,
        encabezado: clonar(encabezado.value),
        diagnosticos: clonar(diagnosticos.value),
        enfasis: clonar(enfasis.value),
        juegoDemocratico: juegoDemocratico.value,
        actividadesSeleccionadas: clonar(actividadesSeleccionadas.value),
        usarPlantillaHorario: usarPlantillaHorario.value,
        cronograma: clonar(cronograma.value),
        actualizadoEn: new Date().toISOString()
      }
      storage.escribir(CLAVE_CICLOS, ciclos.value)
    },
    { deep: true }
  )

  watch(dirigentesPorRama, (val) => storage.escribir(CLAVE_DIRIGENTES, val), { deep: true })

  watch([() => encabezado.value.fechaInicio, () => encabezado.value.fechaFin], ([inicio, fin]) => {
    if (inicio && fin && !fechaInvalida.value) errorGenerarSemanas.value = ''
  })

  const sincronizarPlantillaHorario = () => {
    for (const reunion of cronograma.value) {
      if (!reunion.programa) continue
      if (usarPlantillaHorario.value) {
        if (esHorarioVacio(reunion.programa.horario)) {
          reunion.programa.horario = crearPlantillaHorario()
        }
      } else if (esHorarioPlantilla(reunion.programa.horario)) {
        reunion.programa.horario = crearHorarioBase()
      }
    }
  }

  watch(usarPlantillaHorario, () => {
    if (!cargandoCiclo) sincronizarPlantillaHorario()
  })

  watch(vistaActual, (nuevaVista) => {
    if (nuevaVista === 'moduloB' || nuevaVista === 'moduloC') {
      sincronizarPlantillaHorario()
    }
  })


  const marcarFechaInvalida = (invalida, mostrarError = false) => {
    fechaInvalida.value = invalida
    if (invalida && mostrarError) errorGenerarSemanas.value = ERROR_FECHA_INVALIDA
    else if (!invalida && errorGenerarSemanas.value === ERROR_FECHA_INVALIDA) errorGenerarSemanas.value = ''
  }

  // Acciones
  const agregarDirigente = (nombre, ramaObjetivo = rama.value || RAMA_DEFAULT) => {
  const n = nombre.trim()
  const lista = dirigentesPorRama.value[ramaObjetivo]
    if (n && lista && !lista.includes(n)) lista.push(n)
  }

  const eliminarDirigente = (nombre, ramaObjetivo = rama.value || RAMA_DEFAULT) => {
    if (!dirigentesPorRama.value[ramaObjetivo]) return
    dirigentesPorRama.value[ramaObjetivo] = dirigentesPorRama.value[ramaObjetivo].filter((d) => d !== nombre)

    if (ramaObjetivo !== rama.value) return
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
    if (fechaInvalida.value) {
      errorGenerarSemanas.value = ERROR_FECHA_INVALIDA
      return
    }
    const { semanas, error } = generarSabados(
      encabezado.value.fechaInicio,
      encabezado.value.fechaFin,
      cronograma.value
    )
    errorGenerarSemanas.value = error || ''
    if (error) return
    cronograma.value = semanas
    sincronizarPlantillaHorario()
    vistaActual.value = 'moduloB'
  }

  const seleccionarCiclo = (id, vistaDestino = null) => {
    const encontrado = ciclos.value.find((c) => c.id === id)
    if (!encontrado) return

    cargandoCiclo = true
    cicloActivoId.value = encontrado.id
    storage.escribir(CLAVE_CICLO_ACTIVO, encontrado.id)

    rama.value = encontrado.rama
    encabezado.value = clonar(encontrado.encabezado)
    diagnosticos.value = clonar(encontrado.diagnosticos)
    enfasis.value = clonar(encontrado.enfasis)
    juegoDemocratico.value = encontrado.juegoDemocratico || ''
    actividadesSeleccionadas.value = clonar(encontrado.actividadesSeleccionadas)
    usarPlantillaHorario.value = encontrado.usarPlantillaHorario ?? true
    cronograma.value = clonar(encontrado.cronograma)
    fechaInvalida.value = false
    errorGenerarSemanas.value = ''

    if (vistaDestino) vistaActual.value = vistaDestino
    nextTick(() => {
      cargandoCiclo = false
    })
  }

  const crearNuevoCiclo = (nuevaRama, sobrescribir = false) => {
    const nuevo = crearCicloBase(nuevaRama)

    if (sobrescribir && cicloActivoId.value) {
      const idx = ciclos.value.findIndex((c) => c.id === cicloActivoId.value)
      if (idx !== -1) {
        ciclos.value[idx] = nuevo
      } else {
        ciclos.value.unshift(nuevo)
      }
    } else {
      ciclos.value.unshift(nuevo)
    }

    storage.escribir(CLAVE_CICLOS, ciclos.value)
    usarPlantillaHorario.value = true
    seleccionarCiclo(nuevo.id, 'moduloA')
  }

  const eliminarCiclo = (id) => {
    ciclos.value = ciclos.value.filter((c) => c.id !== id)
    storage.escribir(CLAVE_CICLOS, ciclos.value)

    if (cicloActivoId.value !== id) return
    if (ciclos.value.length > 0) {
      seleccionarCiclo(ciclos.value[0].id)
      return
    }

    cargandoCiclo = true
    cicloActivoId.value = null
    storage.escribir(CLAVE_CICLO_ACTIVO, null)
    rama.value = ''
    encabezado.value = crearEncabezadoBase()
    diagnosticos.value = crearFilasBase()
    enfasis.value = crearFilasBase()
    juegoDemocratico.value = ''
    actividadesSeleccionadas.value = ['', '', '']
    usarPlantillaHorario.value = true
    cronograma.value = []
    fechaInvalida.value = false
    errorGenerarSemanas.value = ''
    vistaActual.value = 'landing'
    nextTick(() => {
      cargandoCiclo = false
    })
  }

  const exportarCicloJSON = () => {
    if (!cicloActivo.value) return false
    const payload = { tipo: 'kairos_ciclo', version: 1, ciclo: clonar(cicloActivo.value) }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const MESES_MIN = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ]
    const unidad = (encabezado.value.tropa || 'Unidad').trim()
    const numLimpio = String(encabezado.value.cicloNumero || '')
      .replace(/^(ciclo\s*)?#?\s*/i, '')
      .trim()
    const num = numLimpio ? ` #${numLimpio}` : ''

    let periodo = ''
    if (encabezado.value.fechaInicio && encabezado.value.fechaFin) {
      const fIni = new Date(`${encabezado.value.fechaInicio}T12:00:00`)
      const fFin = new Date(`${encabezado.value.fechaFin}T12:00:00`)
      if (!isNaN(fIni) && !isNaN(fFin)) {
        periodo = ` (${MESES_MIN[fIni.getMonth()]} - ${MESES_MIN[fFin.getMonth()]} ${fFin.getFullYear()})`
      }
    }

    const nombreArchivo = `${unidad}${num}${periodo}`.replace(/[\\/:*?"<>|.]/g, '').trim()

    const a = document.createElement('a')
    a.href = url
    a.download = nombreArchivo
    a.click()
    URL.revokeObjectURL(url)
    return true
  }

  const importarCicloJSON = (archivo) =>
    new Promise((resolve, reject) => {
      if (!archivo) return reject(new Error('No se seleccionó ningún archivo.'))
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''))
          const crudo = parsed?.tipo === 'kairos_ciclo' && parsed.ciclo ? parsed.ciclo : parsed
          const validado = normalizarCiclo(crudo)
          if (!validado) return reject(new Error('El archivo JSON no tiene un formato de ciclo válido.'))

          const idxExistente = ciclos.value.findIndex((c) => c.id === validado.id)
          if (idxExistente !== -1) {
            const sobrescribir = confirm(
              'Este ciclo ya existe en tu lista. Aceptar para sobrescribirlo o Cancelar para importarlo como copia nueva.'
            )
            if (sobrescribir) {
              ciclos.value[idxExistente] = { ...validado, actualizadoEn: new Date().toISOString() }
            } else {
              validado.id = generarId()
              ciclos.value.unshift(validado)
            }
          } else {
            ciclos.value.unshift(validado)
          }

          storage.escribir(CLAVE_CICLOS, ciclos.value)
          seleccionarCiclo(validado.id, 'moduloA')
          resolve(validado)
        } catch {
          reject(new Error('No se pudo leer el archivo JSON. Verifica que no esté dañado.'))
        }
      }
      reader.onerror = () => reject(new Error('Error al leer el archivo desde el dispositivo.'))
      reader.readAsText(archivo)
    })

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
    marcarFechaInvalida,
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
    ciclos,
    cicloActivoId,
    cicloActivo,
    seleccionarCiclo,
    eliminarCiclo,
    exportarCicloJSON,
    importarCicloJSON,
    modalOpcionesAbierto,
    dirigentesPorRama,
    crearNuevoCiclo,
    usarPlantillaHorario
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useCicloStore, import.meta.hot))
}
