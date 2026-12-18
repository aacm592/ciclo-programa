<!-- Modal de selección de rama al crear un ciclo -->
<script setup>
import { ref, watch } from 'vue'
import { RAMAS, obtenerRamaPorId } from '../../utils/areasCrecimiento'
import { useCicloStore } from '../../stores/cicloStore'

const props = defineProps({ show: Boolean })
const emit = defineEmits(['seleccionar', 'cancelar'])

const store = useCicloStore()
const ramaPendiente = ref(null)

watch(() => props.show, (abierto) => {
  if (!abierto) ramaPendiente.value = null
})

const alElegirRama = (idRama) => {
  if (!store.tieneCicloCreado) {
    emit('seleccionar', idRama, false)
    return
  }
  ramaPendiente.value = idRama
}

const confirmarAccion = (sobrescribir) => {
  if (!ramaPendiente.value) return
  const id = ramaPendiente.value
  ramaPendiente.value = null
  emit('seleccionar', id, sobrescribir)
}

const estilosRama = {
  lobatos:     'hover:border-amber-400 hover:bg-amber-500/25 hover:text-amber-800 dark:hover:text-amber-200 hover:shadow-amber-500/30',
  exploradores:'hover:border-blue-400 hover:bg-blue-500/25 hover:text-blue-800 dark:hover:text-blue-200 hover:shadow-blue-500/30',
  pioneros:    'hover:border-rose-400 hover:bg-rose-500/25 hover:text-rose-800 dark:hover:text-rose-200 hover:shadow-rose-500/30',
  rovers:      'hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-emerald-800 dark:hover:text-emerald-200 hover:shadow-emerald-500/30',
}
</script>

<template>
  <Teleport to="body">
      <div
      v-if="show"
      class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in"
      >
        <div class="bg-white/100 dark:bg-slate-900 border border-gris-lavanda/40 dark:border-gris-lavanda/20 rounded-3xl shadow-2xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-6 sm:p-7 space-y-5 sm:space-y-6">
          <template v-if="!ramaPendiente">
            <h3 class="text-xl font-bold font-display text-morado dark:text-white text-center tracking-tight">
              ¿A qué rama corresponde este ciclo?
            </h3>
            <div class="grid grid-cols-1 gap-3">
              <button
                v-for="r in RAMAS"
                :key="r.id"
                type="button"
                @click="alElegirRama(r.id)"
                :class="[
                  'p-3.5 rounded-full border border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-200 font-bold text-sm text-center transition-all cursor-pointer shadow-sm active:scale-[0.98]',
                  'hover:shadow-md hover:inset-shadow-xs hover:inset-shadow-white/50',
                  estilosRama[r.id]
                ]"
              >
                {{ r.nombre }}
              </button>
            </div>
            <button
              type="button"
              @click="$emit('cancelar')"
              class="w-full text-center text-xs font-bold text-rose-500 hover:text-rose-600 dark:text-rose-400 pt-1 cursor-pointer transition-colors"
            >
              Cancelar
            </button>
          </template>

        <!-- Paso 2: Sobrescribir o Guardar como nuevo -->
        <template v-else>
          <div class="text-center space-y-2">
            <h3 class="text-xl font-bold font-display text-morado dark:text-white tracking-tight">
              ¿Cómo desea guardar el ciclo?
            </h3>
            <p class="text-sm text-slate-600 dark:text-gris-lavanda leading-relaxed">
              Al sobrescribir se reemplazará
              <span class="block font-bold text-slate-900 dark:text-white mt-0.5">
                {{ obtenerRamaPorId(store.rama).nombre }}{{ store.encabezado.tropa ? ` – ${store.encabezado.tropa}` : '' }}.
              </span>
            </p>
          </div>

          <div class="grid grid-cols-1 gap-3 pt-1">
            <button
              type="button"
              @click="confirmarAccion(true)"
              class="p-3.5 rounded-full bg-jade hover:bg-emerald-700 text-white font-bold text-sm text-center transition-colors cursor-pointer shadow-sm"
            >
              Sobrescribir ciclo
            </button>
            <button
              type="button"
              @click="confirmarAccion(false)"
              class="p-3.5 rounded-full border border-gris-lavanda dark:border-gris-lavanda/60 bg-transparent hover:bg-morado/5 dark:hover:bg-white/10 text-morado dark:text-white font-bold text-sm text-center transition-colors cursor-pointer"
            >
              Guardar como nuevo
            </button>
          </div>

          <button
            type="button"
            @click="ramaPendiente = null"
            class="w-full text-center text-sm font-bold text-slate-600 hover:text-morado dark:text-gris-lavanda dark:hover:text-white pt-1 cursor-pointer transition-colors"
          >
            Atrás
          </button>
        </template>
      </div>
    </div>
  </Teleport>
</template>

