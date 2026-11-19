<script setup>
import { ref, watch } from 'vue'
import GlassButton from '../common/GlassButton.vue'
import GlassInput from '../common/GlassInput.vue'

const props = defineProps({
  show: Boolean,
  cargando: Boolean
})

const emit = defineEmits(['cerrar', 'exportar-solo', 'exportar-fusionado'])

const archivoPdf = ref(null)
const paginaInicio = ref()
const paginaFin = ref()
const errorLocal = ref('')

const paso = ref('seleccion') // 'seleccion' | 'cuadernillo'

watch(
  () => props.show,
  (visible) => {
    if (!visible) {
      paso.value = 'seleccion'
      errorLocal.value = ''
    }
  }
)

const alSeleccionarArchivo = (event) => {
  const file = event.target.files?.[0] || null
  errorLocal.value = ''
  if (file && file.type !== 'application/pdf') {
    errorLocal.value = 'El archivo debe estar en formato PDF.'
    archivoPdf.value = null
    return
  }
  archivoPdf.value = file
}

const confirmarFusion = () => {
  if (!archivoPdf.value) {
    errorLocal.value = 'Selecciona primero tu Cuadernillo IM Nivel II en PDF.'
    return
  }

  const inicio = Number(paginaInicio.value)
  const fin = Number(paginaFin.value)

  if (!inicio || !fin || inicio < 1 || fin < inicio) {
    errorLocal.value = 'El rango no es válido: la página final debe ser mayor o igual a la inicial.'
    return
  }

  errorLocal.value = ''
  emit('exportar-fusionado', {
    archivo: archivoPdf.value,
    paginaInicio: inicio,
    cantidadEliminar: fin - inicio + 1
  })
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
    >
      <div
        class="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl border border-white dark:border-white/10 rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-5"
      >
        <div class="text-center space-y-1">
          <h3 class="text-xl font-bold font-display text-morado dark:text-white tracking-tight">
            Exportar a PDF
          </h3>
          <p class="text-xs text-slate-600 dark:text-slate-300">
            {{
              paso === 'seleccion'
                ? 'Elige el formato en el que deseas descargar tu planificación.'
                : ''
            }}
          </p>
        </div>

        <!-- PASO 1: Selección de modalidad -->
        <div v-if="paso === 'seleccion'" class="space-y-3">
          <GlassButton
            variant="secondary"
            class="w-full py-3.5"
            :disabled="cargando"
            @click="emit('exportar-solo')"
          >
            Descargar sólo ciclo y reuniones
          </GlassButton>

          <GlassButton
            variant="primary"
            class="w-full py-3.5"
            :disabled="cargando"
            @click="paso = 'cuadernillo'"
          >
            Descargar con cuadernillo IM nivel II
          </GlassButton>
        </div>

        <!-- PASO 2: Configuración e inyección en Cuadernillo -->
        <div v-else class="space-y-4">
          <!-- Recuadro principal notable -->
          <label
            class="flex flex-col items-center justify-center gap-2.5 border-2 border-dashed rounded-2xl py-8 px-4 cursor-pointer transition-all text-center"
            :class="
              archivoPdf
                ? 'border-jade bg-jade/10 dark:bg-jade/15'
                : 'border-slate-300 dark:border-slate-600 bg-slate-100/70 dark:bg-slate-800/50 hover:border-morado dark:hover:border-indigo-400'
            "
          >
            <!-- Ícono archivo con flecha arriba -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="w-7 h-7"
              :class="archivoPdf ? 'text-jade' : 'text-morado dark:text-indigo-300'"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="1.8"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>

            <span class="text-xs font-display font-bold text-slate-700 dark:text-slate-200 break-all">
              {{ archivoPdf ? archivoPdf.name : 'Seleccionar cuadernillo en formato PDF' }}
            </span>

            <input
              type="file"
              accept="application/pdf"
              class="hidden"
              @change="alSeleccionarArchivo"
            />
          </label>

          <!-- Entradas de páginas -->
          <div class="grid grid-cols-2 gap-3">
            <GlassInput
              v-model="paginaInicio"
              type="number"
              label="Desde página"
              placeholder="Ej. 11"
            />
            <GlassInput
              v-model="paginaFin"
              type="number"
              label="Hasta página"
              placeholder="Ej. 19"
            />
          </div>

          <p v-if="errorLocal" class="text-xs font-bold text-rose-500 dark:text-rose-400 text-center">
            {{ errorLocal }}
          </p>

          <!-- Acciones del paso 2 -->
          <div class="flex gap-3 pt-1">
            <GlassButton
              variant="outline"
              class="w-1/3 flex items-center justify-center gap-2 dark:border-indigo-400 dark:text-white dark:hover:bg-indigo-400/10"
              :disabled="cargando"
              @click="paso = 'seleccion'"
            >
              <span>Volver</span>
            </GlassButton>

            <GlassButton
              variant="primary"
              class="w-2/3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="cargando || !archivoPdf"
              @click="confirmarFusion"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" />
              </svg>
              <span>{{ cargando ? 'Fusionando...' : 'Descargar PDF' }}</span>
            </GlassButton>
          </div>
        </div>

        <button
          type="button"
          :disabled="cargando"
          @click="emit('cerrar')"
          class="w-full text-center text-xs font-bold text-rose-500 hover:text-rose-600 dark:text-rose-400 pt-1 cursor-pointer transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  </Teleport>
</template>