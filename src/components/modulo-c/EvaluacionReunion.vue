<script setup>
import { ref, onMounted, watch } from 'vue'
import { useCicloStore, crearAsistenciaBase, crearEvaluacionBase } from '../../stores/cicloStore'
import GlassTextarea from '../common/GlassTextarea.vue'
import GlassInput from '../common/GlassInput.vue'
import IconCalendario from '../common/IconCalendario.vue'

const store = useCicloStore()
const reunionActivaIndex = ref(0)
const reunionSeleccionada = ref(null)

const OPCIONES_EVALUACION = ['Sí', 'No', 'Parcial']

const PREGUNTAS_EVALUACION = [
  { key: 'cumplePrograma', label: '¿Se cumplió el programa?' },
  { key: 'cumpleObjetivo', label: '¿Se cumplió el objetivo de la actividad principal?' },
  { key: 'contribuyeObjetivos', label: '¿Se logró contribuir al desarrollo de los objetivos?' },
  { key: 'coherenciaEnfasis', label: '¿Las actividades guardaron coherencia con el énfasis?' }
]

const estaEvaluada = (reunion) => {
  const ev = reunion?.programa?.evaluacion
  if (!ev) return false
  return Boolean(
    ev.cumplePrograma &&
    ev.cumpleObjetivo &&
    ev.contribuyeObjetivos &&
    ev.coherenciaEnfasis &&
    ev.narrativa?.trim()
  )
}

onMounted(() => {
  if (store.reunionesValidas.length > 0) {
    // Detectar si hoy es día de reunión para auto-seleccionar la pestaña
    const hoy = new Date()
    const fechaHoyStr = `${hoy.getDate()}-${hoy.getMonth() + 1}-${hoy.getFullYear().toString().slice(-2)}`

    const indexHoy = store.reunionesValidas.findIndex((r) => r.fecha === fechaHoyStr)
    if (indexHoy !== -1) {
      reunionActivaIndex.value = indexHoy
    }

    seleccionarReunion(reunionActivaIndex.value)
  }
})

const seleccionarReunion = (index) => {
  reunionActivaIndex.value = index
  const reunion = store.reunionesValidas[index]

  // Parche de seguridad por si es una reunión vieja sin el objeto evaluación
  reunion.programa.asistencia = {
    ...crearAsistenciaBase(),
    ...(reunion.programa.asistencia || {})
  }
  reunion.programa.evaluacion = {
    ...crearEvaluacionBase(),
    ...(reunion.programa.evaluacion || {})
  }

  reunionSeleccionada.value = reunion
}

watch(reunionActivaIndex, (newIndex) => {
  seleccionarReunion(newIndex)
})
</script>

<template>
  <div v-if="store.reunionesValidas.length === 0" class="text-center p-8 text-rose-500 font-bold">
    No hay reuniones válidas para evaluar.
  </div>

  <div v-else class="space-y-6">
    <!-- PESTAÑAS DE NAVEGACIÓN -->
    <div class="custom-scrollbar flex overflow-x-auto gap-3 pb-3 snap-x">
      <button
        v-for="(reunion, index) in store.reunionesValidas"
        :key="reunion.fecha"
        @click="reunionActivaIndex = index"
        :class="[
          'relative shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-2xl border-2 transition-all cursor-pointer snap-start text-left',
          // Color de fondo según si está evaluada o no
          estaEvaluada(reunion)
            ? 'bg-jade text-white'
            : 'bg-white/60 dark:bg-slate-800/70 text-morado dark:text-slate-200 hover:bg-white/90 dark:hover:bg-slate-700/80',
          // Feedback interno exclusivo de la pestaña activa (sin desbordamiento)
          reunionActivaIndex === index
            ? estaEvaluada(reunion)
              ? 'border-white/90 shadow-md opacity-100'
              : 'border-morado dark:border-white/80 bg-white dark:bg-slate-800 shadow-md opacity-100'
            : 'border-transparent opacity-65 hover:opacity-100'
        ]"
      >
        <IconCalendario :completado="estaEvaluada(reunion)" class="w-5 h-5 shrink-0" />

        <div class="flex flex-col leading-tight">
          <span class="font-display font-bold text-sm whitespace-nowrap">
            Evaluación {{ index + 1 }}
          </span>
          <span class="text-[11px] opacity-80 whitespace-nowrap">
            ({{ reunion.fecha }})
          </span>
        </div>
      </button>
    </div>

    <!-- CONTENIDO: RESUMEN Y CUESTIONARIO -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" v-if="reunionSeleccionada">
      <!-- COLUMNA IZQUIERDA: RESUMEN COMPACTO -->
      <div
        class="lg:col-span-1 bg-white/60 dark:bg-slate-900/70 backdrop-blur-md p-6 rounded-2xl border border-white/60 dark:border-white/10 space-y-6 shadow-sm h-fit"
      >
        <h4
          class="font-display font-black text-morado dark:text-white tracking-wider uppercase border-b border-gris-lavanda/20 dark:border-white/10 pb-3"
        >
          Resumen Planificado
        </h4>

        <div class="space-y-1.5">
          <p class="text-xs font-display font-bold text-jade uppercase tracking-wider">
            Objetivo Principal:
          </p>
          <p class="text-sm text-slate-600 dark:text-slate-400 italic">
            {{ reunionSeleccionada.programa.objetivo || 'Sin objetivo definido' }}
          </p>
        </div>

        <div class="space-y-4">
          <p class="text-xs font-display font-bold text-jade uppercase tracking-wider">
            Cronograma Resumido:
          </p>
          <ul class="divide-y divide-gris-lavanda/20 dark:divide-white/10">
            <li
              v-for="fila in reunionSeleccionada.programa.horario"
              :key="fila.id"
              class="py-3 first:pt-1 last:pb-0 flex items-start gap-4"
            >
              <span class="font-bold text-xs text-morado dark:text-white min-w-[42px] pt-0.5">
                {{ fila.hora }}
              </span>
              <div class="flex-1 min-w-0">
                <p class="font-bold text-sm text-slate-800 dark:text-white leading-snug">
                  {{ fila.actividad || 'Actividad sin nombre' }}
                </p>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Resp: {{ fila.responsables || 'N/A' }}<template v-if="fila.duracion != null && fila.duracion !== ''"> | {{ fila.duracion }} min</template>
                </p>
              </div>
            </li>
          </ul>
        </div>

        <div class="space-y-2 pt-3 border-t border-gris-lavanda/20 dark:border-white/10">
          <p class="text-xs font-display font-bold text-jade uppercase tracking-wider">
            Objetivos Educativos:
          </p>
            <div class="space-y-4">
              <div
              v-for="(obj, i) in reunionSeleccionada.programa.objetivosEducativos"
              :key="obj.id"
              class="py-2 first:pt-0 last:pb-0 text-xs"
              >
              <template v-if="obj.area">
                <p class="font-bold text-morado dark:text-white">{{ obj.area }}</p>
                <p v-if="obj.media" class="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  <span class="font-bold text-jade">Media:</span> {{ obj.media }}
                </p>
                <p v-if="obj.tardia" class="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  <span class="font-bold text-jade">Tardía:</span> {{ obj.tardia }}
                </p>
              </template>
              <p v-else class="text-[11px] text-slate-400 italic">Área {{ i + 1 }} no definida</p>
            </div>
          </div>
        </div>
      </div>

      <!-- COLUMNA DERECHA: FORMULARIO DE EVALUACIÓN -->
      <div
        class="lg:col-span-2 bg-white/40 p-5 rounded-xl border border-white/60 space-y-5 shadow-sm"
      >
        <h4 class="font-display font-black text-morado tracking-wide uppercase mb-4">
          Cuestionario de Evaluación
        </h4>

        <!-- 1. REGISTRO DE ASISTENCIA -->
        <div class="space-y-3 pb-4 border-b border-gris-lavanda/20">
          <h5 class="text-xs font-display font-bold text-jade uppercase tracking-wider">
            Control de Asistencia
          </h5>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <GlassInput
              v-model.number="reunionSeleccionada.programa.asistencia.total"
              type="number"
              label="N° de asistentes"
            />
            <GlassInput
              v-model.number="reunionSeleccionada.programa.asistencia.varones"
              type="number"
              label="Varones"
            />
            <GlassInput
              v-model.number="reunionSeleccionada.programa.asistencia.mujeres"
              type="number"
              label="Mujeres"
            />
            <GlassInput
              v-model.number="reunionSeleccionada.programa.asistencia.ultimaReunion"
              type="number"
              label="Asist. última reu."
            />
            <GlassInput
              v-model.number="reunionSeleccionada.programa.asistencia.nuevos"
              type="number"
              label="Nuevos"
            />
            <GlassInput
              v-model.number="reunionSeleccionada.programa.asistencia.dirigentes"
              type="number"
              label="N° de dirigentes"
            />
          </div>
        </div>

        <!-- 2. PREGUNTAS DE OPCIÓN ÚNICA (SÍ / NO / PARCIAL) -->
        <div class="space-y-4">
          <div
            v-for="pregunta in PREGUNTAS_EVALUACION"
            :key="pregunta.key"
            class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4"
          >
            <p class="text-xs font-display font-bold text-morado dark:text-slate-200 uppercase tracking-wider">
              {{ pregunta.label }}
            </p>

            <div class="flex items-center gap-4 shrink-0">
              <label
                v-for="opcion in OPCIONES_EVALUACION"
                :key="opcion"
                class="inline-flex items-center gap-1.5 text-sm cursor-pointer select-none transition-colors"
                :class="
                  reunionSeleccionada.programa.evaluacion[pregunta.key] === opcion
                    ? 'text-jade font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-morado dark:hover:text-white'
                "
              >
                <input
                  type="radio"
                  :name="`${reunionSeleccionada.fecha}-${pregunta.key}`"
                  :value="opcion"
                  v-model="reunionSeleccionada.programa.evaluacion[pregunta.key]"
                  class="w-4 h-4 accent-jade cursor-pointer"
                />
                <span>{{ opcion }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 3. EVALUACIÓN NARRATIVA DE LA REUNIÓN -->
        <div class="pt-2 border-t border-gris-lavanda/20">
          <GlassTextarea
            v-model="reunionSeleccionada.programa.evaluacion.narrativa"
            label="Evaluación"
            placeholder="Haz una evaluación de tu reunión contando todo lo que ocurrió..."
            :rows="5"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-in-out;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.5) transparent;
}

.custom-scrollbar::-webkit-scrollbar {
  height: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(148, 163, 184, 0.12);
  border-radius: 9999px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.45);
  border-radius: 9999px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #029062;
}
</style>
