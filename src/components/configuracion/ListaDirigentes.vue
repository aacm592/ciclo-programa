<script setup>
import { ref } from 'vue'
import { useCicloStore } from '../../stores/cicloStore'
import GlassCard from '../common/GlassCard.vue'
import GlassInput from '../common/GlassInput.vue'
import GlassButton from '../common/GlassButton.vue'
import IconTrash from '../common/IconTrash.vue'

const store = useCicloStore()
const nuevoDirigente = ref('')

const agregarDirigente = () => {
  store.agregarDirigente(nuevoDirigente.value)
  nuevoDirigente.value = ''
}
</script>

<template>
  <div class="rounded-2xl border border-gris-lavanda/25 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-4">
    <h4 class="text-base font-bold font-display text-morado dark:text-white">
      Dirigentes
    </h4>

    <!-- Input unido al botón Añadir -->
    <div class="flex rounded-xl overflow-hidden border border-gris-lavanda/30 dark:border-slate-700/80 bg-white dark:bg-slate-950/60 focus-within:border-jade/60 transition-colors">
      <input
        v-model="nuevoDirigente"
        type="text"
        placeholder="Nuevo dirigente"
        @keyup.enter="agregarDirigente"
        class="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
      />
      <button
        type="button"
        @click="agregarDirigente"
        class="px-5 py-2.5 bg-jade hover:bg-emerald-600 text-white text-sm font-bold transition-colors cursor-pointer"
      >
        Añadir
      </button>
    </div>

    <div v-if="store.dirigentes.length === 0" class="text-center text-slate-500 text-sm py-3">
      No hay dirigentes registrados.
    </div>

    <ul v-else class="space-y-2">
      <li
        v-for="dirigente in store.dirigentes"
        :key="dirigente"
        class="flex justify-between items-center bg-white dark:bg-slate-900/80 border border-gris-lavanda/20 dark:border-slate-800 px-4 py-3 rounded-xl"
      >
        <span class="font-bold text-sm text-morado dark:text-white">{{ dirigente }}</span>
        <button
          type="button"
          @click="store.eliminarDirigente(dirigente)"
          class="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
          title="Eliminar dirigente"
        >
          <IconTrash />
        </button>
      </li>
    </ul>
  </div>
</template>