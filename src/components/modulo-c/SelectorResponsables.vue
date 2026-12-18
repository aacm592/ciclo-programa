<script setup>
import { ref, computed } from 'vue'
import { useCicloStore } from '../../stores/cicloStore'
import IconChevronDown from '../common/IconChevronDown.vue'

const props = defineProps({
  modelValue: { type: Array, required: true }
})
const emit = defineEmits(['update:modelValue'])

const store = useCicloStore()
const mostrarDropdownResponsables = ref(false)

// Actúa como puente entre la prop del padre y los checkboxes locales
const responsables = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})
</script>

<template>
  <div class="flex flex-col gap-1.5 w-full relative">
    <label class="text-xs font-display font-bold text-morado dark:text-slate-200 uppercase tracking-wider">
      Responsable(s) de la Actividad
    </label>

    <!-- Botón que activa el dropdown -->
    <button
      type="button"
      @click="mostrarDropdownResponsables = !mostrarDropdownResponsables"
      class="w-full min-h-[44px] glass-input rounded-xl px-3.5 py-2.5 text-left text-slate-800 dark:text-slate-200 font-sans text-sm outline-none focus:ring-2 focus:ring-jade/30 transition-all cursor-pointer bg-white/70 dark:bg-slate-900/40 flex justify-between items-center"
    >
      <span class="truncate pr-4 font-semibold text-jade">
        {{ responsables.length > 0 ? responsables.join(', ') : 'Selecciona dirigente(s)...' }}
      </span>
      <IconChevronDown class="text-slate-400 shrink-0" />
    </button>

    <!-- Menú desplegable flotante con checkboxes -->
    <div
      v-if="mostrarDropdownResponsables"
      @mouseleave="mostrarDropdownResponsables = false"
      class="dropdown-responsables absolute top-full mt-2 left-0 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-gris-lavanda/30 dark:border-white/10 rounded-xl shadow-lg z-50 p-3.5 max-h-60 overflow-y-auto animate-fade-in"
    >
      <div class="flex justify-between items-center mb-2 pb-2 border-b border-gris-lavanda/20 dark:border-white/10">
        <span class="text-xs font-bold text-morado dark:text-slate-200 uppercase tracking-wide">
          Elegir responsables:
        </span>
        <button
          type="button"
          @click="mostrarDropdownResponsables = false"
          class="text-rose-500 hover:text-rose-700 font-bold px-2 py-1 text-xs cursor-pointer"
        >
          Cerrar
        </button>
      </div>

      <div class="flex flex-col gap-2">
        <label
          v-for="dirigente in store.dirigentes"
          :key="dirigente"
          class="flex items-center gap-2.5 cursor-pointer hover:bg-jade/10 dark:hover:bg-slate-800 p-2 rounded-lg transition-colors"
        >
          <input
            type="checkbox"
            :value="dirigente"
            v-model="responsables"
            class="w-4 h-4 text-jade rounded focus:ring-jade/50 border-gray-300 dark:border-slate-600 dark:bg-slate-900 cursor-pointer"
          />
          <span class="text-sm text-slate-700 dark:text-slate-200 font-medium select-none">{{ dirigente }}</span>
        </label>
        
        <span v-if="store.dirigentes.length === 0" class="text-xs text-slate-500 italic">
          Sin dirigentes. Añádelos en las opciones.
        </span>
      </div>
    </div>
  </div>
</template>
