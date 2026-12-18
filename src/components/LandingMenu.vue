<script setup>
import { ref } from 'vue'
import iconoEditarCiclo from '../assets/editar-ciclo.svg?raw'
import { useCicloStore } from '../stores/cicloStore'
import { useTheme } from '../composables/useTheme'
import { useModalAviso } from '../composables/useModalAviso'
import IconArchivoAgregar from './common/IconArchivoAgregar.vue'
import ModalAviso from './shared/ModalAviso.vue'
import ModalRama from './shared/ModalRama.vue'

const store = useCicloStore()
const { isDarkMode } = useTheme()
const { modal, cerrarModal, verificarRequisitos } = useModalAviso()
const mostrarModalRama = ref(false)

const intentarCrearCiclo = () => {
  if (verificarRequisitos()) mostrarModalRama.value = true
}

const intentarEditarCiclo = () => {
  const sinCiclo = { btnLabel: 'Crear nuevo ciclo', accion: () => (mostrarModalRama.value = true) }
  if (verificarRequisitos(sinCiclo)) store.vistaActual = 'moduloA'
}

const seleccionarRama = (idRama, sobrescribir = false) => {
  mostrarModalRama.value = false
  store.crearNuevoCiclo(idRama, sobrescribir)
}

const PILDORAS = [
  { id: 'lobatos',      nombre: 'Lobatos',      dot: 'bg-yellow-400', activa: 'border-amber-400/40 bg-amber-500/10 text-amber-800 dark:text-amber-200' },
  { id: 'exploradores', nombre: 'Exploradores', dot: 'bg-blue-500',   activa: 'border-blue-400/40 bg-blue-500/10 text-blue-800 dark:text-blue-200' },
  { id: 'pioneros',     nombre: 'Pioneros',     dot: 'bg-red-500',    activa: 'border-rose-400/40 bg-rose-500/10 text-rose-800 dark:text-rose-200' },
  { id: 'rovers',       nombre: 'Rovers',       dot: 'bg-green-500',  activa: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200' },
]
</script>

<template>
  <!-- Contenedor Dark Glassmorphism -->
  <div
    :class="[
      'relative w-full max-w-5xl mx-auto mt-2 md:mt-4 rounded-3xl md:rounded-[2rem] p-6 sm:p-10 md:p-16 shadow-2xl overflow-hidden transition-all duration-300',
      isDarkMode
        ? 'bg-slate-900/75 backdrop-blur-xl border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.4)] text-white'
        : 'bg-white/75 backdrop-blur-xl border border-white/80 shadow-[0_8px_32px_rgba(67,61,149,0.08)] text-morado'
    ]"
  >
    <!-- Diseño en dos columnas -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mt-2 md:mt-4">
      <!-- Columna Izquierda: Título -->
      <div class="flex items-center">
        <h2 :class="['text-3xl sm:text-5xl md:text-6xl font-display font-medium leading-tight tracking-tight transition-colors', isDarkMode ? 'text-white' : 'text-morado']">
          Planificación<br />nacida del<br />escultismo.
        </h2>
      </div>

      <!-- Columna Derecha: Botones Principales -->
      <div :class="['flex flex-col justify-center gap-4 md:gap-5 md:pl-8 pt-6 md:pt-0 border-t md:border-t-0 md:border-l', isDarkMode ? 'border-white/10' : 'border-gris-lavanda/30']">
        <button @click="intentarCrearCiclo"
          :class="[
            'px-5 sm:px-6 py-4 rounded-2xl border transition-all text-base font-semibold flex items-center justify-between cursor-pointer group',
            isDarkMode
              ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
              : 'bg-white/80 hover:bg-white border-gris-lavanda/40 text-morado shadow-sm'
          ]"
        >
          Crear nuevo ciclo
          <IconArchivoAgregar class="size-5 shrink-0 group-hover:translate-x-1 transition-transform" />
        </button>
        <button @click="intentarEditarCiclo"
          :class="[
            'px-5 sm:px-6 py-4 rounded-2xl border transition-all text-base font-semibold flex items-center justify-between cursor-pointer group',
            isDarkMode
              ? 'bg-black/35 hover:bg-black/50 border-white/15 text-gray-200'
              : 'bg-morado/10 hover:bg-morado/20 border-morado/20 text-morado'
          ]"
        >
          Editar ciclo actual
          <span aria-hidden="true" class="size-5 shrink-0 [&>svg]:size-full group-hover:translate-x-1 transition-transform"
            v-html="iconoEditarCiclo"
          ></span>
        </button>
      </div>
    </div>

    <!-- Fila Inferior: Etiquetas tipo píldora -->
    <div :class="['mt-10 md:mt-20 flex flex-wrap gap-2.5 sm:gap-4 pt-6 md:pt-8 border-t transition-colors', isDarkMode ? 'border-white/10' : 'border-gris-lavanda/20']">
      <span
        v-for="p in PILDORAS" :key="p.id"
        :class="['px-4 py-1.5 rounded-full border text-xs flex items-center gap-2 transition-colors',
          !store.tieneCicloCreado || store.rama === p.id
            ? ['pildora-cristal', p.activa]
            : isDarkMode ? 'border-white/15 text-gray-400 bg-white/5' : 'border-gris-lavanda/30 text-slate-500 bg-white/50']"
      >
        <span :class="['w-1.5 h-1.5 rounded-full', p.dot]"></span> {{ p.nombre }}
      </span>
    </div>
  </div>

  <ModalAviso :modal="modal" @close="cerrarModal" />
  <ModalRama :show="mostrarModalRama" @seleccionar="seleccionarRama" @cancelar="mostrarModalRama = false" />
</template>

<style scoped>
.pildora-cristal {
  position: relative;
  backdrop-filter: blur(10px) saturate(130%);
  -webkit-backdrop-filter: blur(10px) saturate(130%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
}

.pildora-cristal::before {
  content: '';
  position: absolute;
  inset: -1px;
  padding: 1px;
  border-radius: inherit;
  background: linear-gradient(
    110deg,
    transparent 38%,
    color-mix(in srgb, color-mix(in srgb, currentColor 35%, white) 35%, transparent) 50%,
    transparent 62%
  ) 0% 50% / 250% 100% no-repeat;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  animation: pildora-cristal 5.5s ease-in-out infinite;
  pointer-events: none;
}

@keyframes pildora-cristal {
  0%, 100% { background-position: 130% 50%; }
  50% { background-position: -30% 50%; }
}

@media (prefers-reduced-motion: reduce) {
  .pildora-cristal::before { animation: none; }
}
</style>
