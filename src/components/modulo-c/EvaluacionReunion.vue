<script setup>
import { computed, ref, watch } from 'vue'
import { useCicloStore, crearAsistenciaBase, crearEvaluacionBase } from '../../stores/cicloStore'
import GlassInput from '../common/GlassInput.vue'
import GlassTextarea from '../common/GlassTextarea.vue'
import IconCalendario from '../common/IconCalendario.vue'

const CAMPOS_ASISTENCIA = [
  { key: 'total', label: 'N° de asistentes' },
  { key: 'varones', label: 'Varones' },
  { key: 'mujeres', label: 'Mujeres' },
  { key: 'ultimaReunion', label: 'Asist. última reu.' },
  { key: 'nuevos', label: 'Nuevos' },
  { key: 'dirigentes', label: 'N° de dirigentes' }
]

const OPCIONES_EVALUACION = ['Sí', 'No', 'Parcial']

const PREGUNTAS_EVALUACION = [
  { key: 'cumplePrograma', label: '¿Se cumplió el programa?' },
  { key: 'cumpleObjetivo', label: '¿Se cumplió el objetivo de la actividad principal?' },
  { key: 'contribuyeObjetivos', label: '¿Se logró contribuir al desarrollo de los objetivos?' },
  { key: 'coherenciaEnfasis', label: '¿Las actividades guardaron coherencia con el énfasis?' }
]

const store = useCicloStore()
const hoy = new Date()
const fechaHoy = `${hoy.getDate()}-${hoy.getMonth() + 1}-${hoy.getFullYear().toString().slice(-2)}`
const indiceHoy = store.reunionesValidas.findIndex((reunion) => reunion.fecha === fechaHoy)
const indiceElegido = ref(Math.max(0, indiceHoy))
const indiceActivo = computed(() =>
  indiceElegido.value < store.reunionesValidas.length ? indiceElegido.value : 0
)
const reunionActiva = computed(() => store.reunionesValidas[indiceActivo.value])
const programa = computed(() => reunionActiva.value?.programa)

const pestanas = computed(() =>
  store.reunionesValidas.map((reunion, indice) => {
    const evaluacion = reunion.programa?.evaluacion
    return {
      fecha: reunion.fecha,
      activa: indice === indiceActivo.value,
      completa: Boolean(
        evaluacion &&
        PREGUNTAS_EVALUACION.every(({ key }) => evaluacion[key]) &&
        evaluacion.narrativa?.trim()
      )
    }
  })
)

watch(
  programa,
  (activo) => {
    if (!activo) return
    // Completa los campos que faltan en ciclos antiguos.
    activo.asistencia = { ...crearAsistenciaBase(), ...activo.asistencia }
    activo.evaluacion = { ...crearEvaluacionBase(), ...activo.evaluacion }
  },
  { immediate: true }
)
</script>

<template>
  <p v-if="!pestanas.length" class="text-center p-8 text-rose-500 font-bold">
    No hay reuniones válidas para evaluar.
  </p>

  <div v-else class="space-y-6">
    <nav class="scrollbar-horizontal flex gap-3 pb-3 snap-x" aria-label="Evaluación de reuniones">
      <button
        v-for="({ fecha, activa, completa }, index) in pestanas"
        :key="fecha"
        type="button"
        class="relative shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-2xl border-2 transition-all cursor-pointer snap-start text-left"
        :aria-current="activa ? 'true' : undefined"
        :class="{
          'bg-jade text-white': completa,
          'bg-white/60 dark:bg-slate-800/70 text-morado dark:text-slate-200 hover:bg-white/90 dark:hover:bg-slate-700/80': !completa,
          'shadow-md opacity-100': activa,
          'border-white/90': activa && completa,
          'border-morado dark:border-white/80 bg-white dark:bg-slate-800': activa && !completa,
          'border-transparent opacity-65 hover:opacity-100': !activa
        }"
        @click="indiceElegido = index"
      >
        <IconCalendario :completado="completa" class="w-5 h-5 shrink-0" />

        <div class="flex flex-col leading-tight">
          <span class="font-display font-bold text-sm whitespace-nowrap">
            Evaluación {{ index + 1 }}
          </span>
          <span class="text-[11px] opacity-80 whitespace-nowrap">
            ({{ fecha }})
          </span>
        </div>
      </button>
    </nav>

    <div v-if="programa" class="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      <section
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
            {{ programa.objetivo || 'Sin objetivo definido' }}
          </p>
        </div>

        <div class="space-y-4">
          <p class="text-xs font-display font-bold text-jade uppercase tracking-wider">
            Cronograma Resumido:
          </p>
          <ul class="divide-y divide-gris-lavanda/20 dark:divide-white/10">
            <li
              v-for="fila in programa.horario"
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
                  Resp: {{ fila.responsables || 'N/A' }}{{
                    fila.duracion != null && fila.duracion !== '' ? ` | ${fila.duracion} min` : ''
                  }}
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
              v-for="(objetivo, index) in programa.objetivosEducativos"
              :key="objetivo.id"
              class="py-2 first:pt-0 last:pb-0 text-xs"
            >
              <template v-if="objetivo.area">
                <p class="font-bold text-morado dark:text-white">{{ objetivo.area }}</p>
                <p v-if="objetivo.media" class="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  <span class="font-bold text-jade">Media:</span> {{ objetivo.media }}
                </p>
                <p v-if="objetivo.tardia" class="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  <span class="font-bold text-jade">Tardía:</span> {{ objetivo.tardia }}
                </p>
              </template>
              <p v-else class="text-[11px] text-slate-400 italic">Área {{ index + 1 }} no definida</p>
            </div>
          </div>
        </div>
      </section>

      <section
        class="lg:col-span-2 bg-white/40 p-5 rounded-xl border border-white/60 space-y-5 shadow-sm"
      >
        <h4 class="font-display font-black text-morado tracking-wide uppercase mb-4">
          Cuestionario de Evaluación
        </h4>

        <div class="space-y-3 pb-4 border-b border-gris-lavanda/20">
          <h5 class="text-xs font-display font-bold text-jade uppercase tracking-wider">
            Control de Asistencia
          </h5>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <GlassInput
              v-for="campo in CAMPOS_ASISTENCIA"
              :key="campo.key"
              v-model.number="programa.asistencia[campo.key]"
              type="number"
              :label="campo.label"
            />
          </div>
        </div>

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
                  programa.evaluacion[pregunta.key] === opcion
                    ? 'text-jade font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-morado dark:hover:text-white'
                "
              >
                <input
                  type="radio"
                  :name="`${reunionActiva.fecha}-${pregunta.key}`"
                  :value="opcion"
                  v-model="programa.evaluacion[pregunta.key]"
                  class="w-4 h-4 accent-jade cursor-pointer"
                />
                <span>{{ opcion }}</span>
              </label>
            </div>
          </div>
        </div>

        <div class="pt-2 border-t border-gris-lavanda/20">
          <GlassTextarea
            v-model="programa.evaluacion.narrativa"
            label="Evaluación"
            placeholder="Haz una evaluación de tu reunión contando todo lo que ocurrió..."
            :rows="5"
          />
        </div>
      </section>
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
</style>
