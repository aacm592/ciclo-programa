<script setup>
import { ref, computed, watch } from 'vue'
import { useCicloStore } from '../../stores/cicloStore'
import { RAMAS } from '../../utils/areasCrecimiento'
import IconTrash from '../common/IconTrash.vue'

const store = useCicloStore()
const nuevoDirigente = ref('')
const ramaSeleccionada = ref(store.rama || 'lobatos')

watch(() => store.rama, (nuevaRama) => {
  if (nuevaRama) ramaSeleccionada.value = nuevaRama
})

const listaActual = computed(() => store.dirigentesPorRama[ramaSeleccionada.value] ?? [])

const agregarDirigente = () => {
  store.agregarDirigente(nuevoDirigente.value, ramaSeleccionada.value)
  nuevoDirigente.value = ''
}
</script>


<template>
  <div class="rounded-2xl border border-gris-lavanda/25 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-4">
    <div class="flex items-center justify-between gap-2">
      <h4 class="text-base font-bold font-display text-morado dark:text-white">
        Dirigentes
      </h4>
      <select
        v-model="ramaSeleccionada"
        class="bg-white dark:bg-slate-900 border border-gris-lavanda/30 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold text-morado dark:text-slate-200 outline-none cursor-pointer"
      >
        <option v-for="r in RAMAS" :key="r.id" :value="r.id">{{ r.nombre }}</option>
      </select>
    </div>
    <!-- Input unido al botón Añadir -->
    <div class="flex rounded-xl overflow-hidden border border-gris-lavanda/30 dark:border-slate-700/80 bg-white dark:bg-slate-950/60 focus-within:border-jade/60 transition-colors">
      <input
        v-model="nuevoDirigente"
        type="text"
        placeholder="Nuevo dirigente"
        @keyup.enter="agregarDirigente"
        class="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
      />
      <button
        type="button"
        @click="agregarDirigente"
        class="px-4 sm:px-5 py-2.5 shrink-0 bg-jade hover:bg-emerald-600 text-white text-sm font-bold transition-colors cursor-pointer"
      >
        Añadir
      </button>
    </div>

    <div v-if="listaActual.length === 0" class="text-center text-slate-500 text-sm py-3">
      No hay dirigentes registrados.
    </div>

    <ul v-else class="space-y-2">
      <li
        v-for="dirigente in listaActual"
        :key="dirigente"
        class="flex justify-between items-center bg-white dark:bg-slate-900/80 border border-gris-lavanda/20 dark:border-slate-800 px-4 py-3 rounded-xl"
      >
        <span class="font-bold text-sm text-morado dark:text-white">{{ dirigente }}</span>
        <button
          type="button"
          @click="store.eliminarDirigente(dirigente, ramaSeleccionada)"
          class="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
          title="Eliminar dirigente"
        >
          <IconTrash />
        </button>
      </li>
    </ul>
  </div>
</template>