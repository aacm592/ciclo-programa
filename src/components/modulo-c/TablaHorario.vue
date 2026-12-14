<script setup>
import { useCicloStore } from '../../stores/cicloStore'
import { generarId } from '../../stores/cicloUtils'
import IconTrash from '../common/IconTrash.vue'

const props = defineProps({
  horario: { type: Array, required: true }
})

const store = useCicloStore()

const sumarMinutos = (horaStr, minutos) => {
  if (!horaStr || !horaStr.includes(':')) return ''
  const [h, m] = horaStr.split(':').map(Number)
  if (isNaN(h) || isNaN(m)) return ''

  const totalMin = (h * 60 + m + (parseInt(minutos) || 0)) % (24 * 60)
  const nuevasHoras = String(Math.floor(totalMin / 60)).padStart(2, '0')
  const nuevosMin = String(totalMin % 60).padStart(2, '0')
  return `${nuevasHoras}:${nuevosMin}`
}

const recalcularHorarios = (indexActual) => {
  for (let i = indexActual; i < props.horario.length - 1; i++) {
    const filaActual = props.horario[i]
    if (filaActual.hora && filaActual.duracion) {
      props.horario[i + 1].hora = sumarMinutos(filaActual.hora, filaActual.duracion)
    }
  }
}

const agregarFila = () => {
  const ultima = props.horario[props.horario.length - 1]
  const proximaHora = ultima?.hora && ultima.duracion ? sumarMinutos(ultima.hora, ultima.duracion) : ''

  props.horario.push({
    id: generarId(),
    hora: proximaHora,
    duracion: 15,
    actividad: '',
    materiales: '',
    responsables: '',
    observaciones: ''
  })
}

const eliminarFila = (index) => {
  const horaOriginal = props.horario[index]?.hora
  props.horario.splice(index, 1)

  if (props.horario.length === 0) return

  if (index === 0) {
    if (horaOriginal) props.horario[0].hora = horaOriginal
    recalcularHorarios(0)
  } else {
    recalcularHorarios(index - 1)
  }
}

</script>

<template>
  <div>
    <div class="mb-3">
      <h4 class="font-display font-bold text-morado dark:text-slate-200 tracking-wide">
        CRONOGRAMA DE ACTIVIDADES
      </h4>
    </div>

    <div class="scrollbar-horizontal rounded-xl border border-gris-lavanda/20 dark:border-white/10 bg-white/30 dark:bg-slate-900/40 shadow-sm">
      <table class="w-full text-sm text-left">
        <thead class="text-xs text-morado dark:text-slate-200 uppercase bg-white/50 dark:bg-black/40 border-b border-gris-lavanda/20 dark:border-white/10">
          <tr>
            <th class="px-3 py-2 w-24">Hora</th>
            <th class="px-3 py-2 w-24">Dur.</th>
            <th class="px-3 py-2 min-w-[200px]">Actividad</th>
            <th class="px-3 py-2">Materiales</th>
            <th class="px-3 py-2">Responsables</th>
            <th class="px-3 py-2">Observaciones</th>
            <th class="px-3 py-2 w-12"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gris-lavanda/10 dark:divide-white/10">
          <tr
            v-for="(fila, index) in horario"
            :key="fila.id"
            class="hover:bg-white/40 dark:hover:bg-white/10 transition-colors"
          >
            <td class="p-1">
              <input
                v-model="fila.hora"
                @input="recalcularHorarios(index)"
                type="time"
                class="w-full bg-transparent border-none p-2 text-xs font-semibold text-morado dark:text-white focus:ring-1 focus:ring-jade rounded cursor-pointer outline-none"
              />
            </td>
            <td class="p-1">
              <div class="flex items-center gap-1">
                <input
                  v-model="fila.duracion"
                  @input="recalcularHorarios(index)"
                  type="number"
                  min="1"
                  placeholder="15"
                  class="w-16 bg-transparent border-none p-2 text-xs font-semibold dark:text-white focus:ring-1 focus:ring-jade rounded text-right outline-none"
                />
                <span class="text-[11px] text-slate-500 dark:text-slate-400 font-medium select-none pr-1">min</span>
              </div>
            </td>
            <td class="p-1">
              <input
                v-model="fila.actividad"
                class="w-full bg-transparent border-none p-2 focus:ring-1 focus:ring-jade rounded dark:text-white dark:placeholder:text-slate-500 outline-none"
                placeholder="Juego o dinámica..."
              />
            </td>
            <td class="p-1">
              <input
                v-model="fila.materiales"
                class="w-full bg-transparent border-none p-2 focus:ring-1 focus:ring-jade rounded dark:text-white dark:placeholder:text-slate-500 outline-none"
                placeholder="Balón, cuerdas..."
              />
            </td>
            <td class="p-1 min-w-[140px]">
              <div v-if="fila.isOtro" class="flex items-center gap-1">
                <input
                  v-model="fila.responsables"
                  type="text"
                  class="w-full bg-white dark:bg-black/40 border border-jade/50 dark:border-jade/30 p-1.5 focus:ring-1 focus:ring-jade rounded text-xs dark:text-white outline-none"
                  placeholder="Nombre..."
                />
                <button
                  type="button"
                  @click="fila.isOtro = false; fila.responsables = ''"
                  class="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-500/10 transition-colors outline-none cursor-pointer inline-flex items-center justify-center flex-shrink-0"
                  title="Volver a la lista"
                >
                  <IconTrash size="w-3.5 h-3.5" />
                </button>
              </div>
              <select
                v-else
                v-model="fila.responsables"
                @change="$event.target.value === 'OTRO' && (fila.isOtro = true, fila.responsables = '')"
                class="w-full bg-transparent border-none p-1.5 focus:ring-1 focus:ring-jade rounded text-xs text-slate-700 dark:text-slate-200 cursor-pointer outline-none"
              >
                <option value="" disabled>Elegir...</option>
                <option v-for="dirigente in store.dirigentes" :key="dirigente" :value="dirigente">
                  {{ dirigente }}
                </option>
                <option value="OTRO" class="font-bold">Otro (escribir)...</option>
              </select>
            </td>
            <td class="p-1 align-top">
              <textarea
                v-model="fila.observaciones"
                class="w-full bg-transparent border-none p-2 focus:ring-1 focus:ring-jade rounded resize-y min-h-[38px] text-xs dark:text-white dark:placeholder:text-slate-500 outline-none"
                placeholder="..."
                rows="1"
              ></textarea>
            </td>
            <td class="p-1 text-center">
              <button
                type="button"
                @click="eliminarFila(index)"
                class="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-500/10 transition-colors cursor-pointer outline-none inline-flex items-center justify-center"
                title="Eliminar fila"
              >
                <IconTrash />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Botón para añadir fila debajo de la tabla -->
    <div class="mt-3 flex items-center justify-start">
      <button
        type="button"
        @click="agregarFila"
        class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-jade dark:text-emerald-400 bg-verde-suave/40 dark:bg-emerald-500/10 hover:bg-verde-suave/80 dark:hover:bg-emerald-500/20 border border-jade/30 dark:border-emerald-500/30 transition-all cursor-pointer shadow-sm active:scale-95"
      >
        <span class="text-base leading-none font-extrabold">+</span>
        Añadir otra fila
      </button>
    </div>
  </div>
</template>
