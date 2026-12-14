<script setup>
import { ref } from 'vue'
import { useCicloStore } from '../../stores/cicloStore'
import { obtenerRamaPorId } from '../../utils/areasCrecimiento'
import ListaDirigentes from '../configuracion/ListaDirigentes.vue'
import IconChevronDown from '../common/IconChevronDown.vue'
import IconTrash from '../common/IconTrash.vue'

defineProps({ show: Boolean })
const emit = defineEmits(['close'])

const store = useCicloStore()
const inputImportar = ref(null)
const feedback = ref({ tipo: '', texto: '' })

const MESES_MIN = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
]

const etiquetaCiclo = (c) => {
  const rama = obtenerRamaPorId(c.rama).nombre
  const unidad = c.encabezado?.tropa?.trim() || 'Sin unidad'
  const numLimpio = String(c.encabezado?.cicloNumero || '')
    .replace(/^(ciclo\s*)?#?\s*/i, '')
    .trim()
  const num = numLimpio ? ` #${numLimpio}` : ''

  let periodo = ' (Sin fechas)'
  if (c.encabezado?.fechaInicio && c.encabezado?.fechaFin) {
    const fIni = new Date(`${c.encabezado.fechaInicio}T12:00:00`)
    const fFin = new Date(`${c.encabezado.fechaFin}T12:00:00`)
    if (!isNaN(fIni) && !isNaN(fFin)) {
      periodo = ` (${MESES_MIN[fIni.getMonth()]} - ${MESES_MIN[fFin.getMonth()]} ${fFin.getFullYear()})`
    }
  }
  return `${rama} ${unidad}${num}${periodo}`
}

const alCambiarCiclo = (e) => {
  store.seleccionarCiclo(Number(e.target.value))
  feedback.value = { tipo: 'ok', texto: 'Ciclo activo actualizado.' }
}

const confirmarEliminarCiclo = () => {
  if (!store.cicloActivoId) return
  if (confirm('¿Eliminar el ciclo seleccionado? Esta acción no se puede deshacer.')) {
    store.eliminarCiclo(store.cicloActivoId)
    feedback.value = { tipo: 'ok', texto: 'Ciclo eliminado.' }
  }
}

const descargarJSON = () => {
  if (store.exportarCicloJSON()) {
    feedback.value = { tipo: 'ok', texto: 'Archivo JSON descargado.' }
  }
}

const procesarImportacion = async (e) => {
  const archivo = e.target.files?.[0]
  e.target.value = ''
  if (!archivo) return
  try {
    await store.importarCicloJSON(archivo)
    feedback.value = { tipo: 'ok', texto: 'Ciclo importado correctamente.' }
    emit('close')
  } catch (err) {
    feedback.value = { tipo: 'error', texto: err.message || 'Error al importar el archivo.' }
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      @click.self="$emit('close')"
      class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 animate-fade-in"
    >
      <div class="bg-white/95 dark:bg-[#0f172a] border border-gris-lavanda/30 dark:border-slate-700/70 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <!-- Encabezado -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5 text-morado dark:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h3 class="text-lg font-bold font-display tracking-tight">Configuración</h3>
          </div>
          <button
            type="button"
            @click="$emit('close')"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            title="Cerrar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- 1. Ciclo Activo (barra unificada con divisor) -->
        <div class="space-y-2">
          <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Ciclo activo
          </label>
          <div class="flex items-center rounded-xl border border-gris-lavanda/30 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 focus-within:border-jade/60 transition-colors">
            <div class="relative flex-1">
              <select
                :value="store.cicloActivoId ?? ''"
                @change="alCambiarCiclo"
                :disabled="!store.ciclos.length"
                class="w-full bg-transparent px-3.5 py-2.5 pr-9 text-sm text-slate-800 dark:text-slate-100 outline-none appearance-none cursor-pointer disabled:opacity-50"
              >
                <option v-if="!store.ciclos.length" value="" disabled class="dark:bg-slate-900">No hay ciclos creados</option>
                <option v-for="c in store.ciclos" :key="c.id" :value="c.id" class="dark:bg-slate-900">
                  {{ etiquetaCiclo(c) }}
                </option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <IconChevronDown />
              </div>
            </div>

            <div v-if="store.cicloActivoId" class="h-5 w-px bg-gris-lavanda/30 dark:bg-slate-700/80"></div>

            <button
              v-if="store.cicloActivoId"
              type="button"
              @click="confirmarEliminarCiclo"
              class="px-3.5 py-2.5 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
              title="Eliminar ciclo actual"
            >
              <IconTrash />
            </button>
          </div>
        </div>

        <!-- 2. Respaldo -->
        <div class="space-y-2">
          <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Respaldo
          </label>
          <div class="grid grid-cols-2 gap-3">
            <button
              type="button"
              @click="descargarJSON"
              :disabled="!store.cicloActivo"
              class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-jade/40 bg-jade/10 dark:bg-emerald-950/50 text-jade dark:text-emerald-400 hover:bg-jade/20 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" />
              </svg>
              Exportar
            </button>

            <button
              type="button"
              @click="inputImportar?.click()"
              class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-gris-lavanda/40 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 15V4m0 0L7 9m5-5l5 5" />
              </svg>
              Importar
            </button>

            <input
              ref="inputImportar"
              type="file"
              accept=".json,application/json"
              class="hidden"
              @change="procesarImportacion"
            />
          </div>

          <p
            v-if="feedback.texto"
            :class="[
              'text-xs font-semibold pt-1',
              feedback.tipo === 'error' ? 'text-rose-500' : 'text-jade dark:text-emerald-400'
            ]"
          >
            {{ feedback.texto }}
          </p>
        </div>

        <!-- 3. Dirigentes -->
        <ListaDirigentes />
      </div>
    </div>
  </Teleport>
</template>