<script setup>
import { useCicloStore } from '../../stores/cicloStore'
import { crearFilaHorario } from '../../stores/cicloUtils'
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
  const hora = ultima?.hora && ultima.duracion ? sumarMinutos(ultima.hora, ultima.duracion) : ''
  props.horario.push(crearFilaHorario({ hora }))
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

    <div class="md:scrollbar-horizontal md:rounded-xl md:border md:border-gris-lavanda/20 md:dark:border-white/10 md:bg-white/30 md:dark:bg-slate-900/40 md:shadow-sm">
      <table class="block md:table w-full text-sm text-left">
        <thead class="hidden md:table-header-group text-xs text-morado dark:text-slate-200 uppercase bg-white/50 dark:bg-black/40 border-b border-gris-lavanda/20 dark:border-white/10">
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
        <tbody class="block md:table-row-group space-y-4 md:space-y-0 md:divide-y md:divide-gris-lavanda/10 md:dark:divide-white/10">
          <tr
            v-for="(fila, index) in horario"
            :key="fila.id"
            class="grid grid-cols-2 gap-3.5 p-4 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-gris-lavanda/25 dark:border-white/10 shadow-sm md:table-row md:p-0 md:rounded-none md:bg-transparent md:dark:bg-transparent md:border-0 md:shadow-none md:hover:bg-white/40 md:dark:hover:bg-white/10 transition-colors"
          >
            <td class="block md:table-cell p-0 md:p-1">
              <span class="block md:hidden text-[11px] font-bold uppercase tracking-wider text-morado dark:text-slate-300 mb-1">Hora</span>
              <input
                v-model="fila.hora"
                @input="recalcularHorarios(index)"
                type="time"
                class="w-full min-w-0 bg-white/75 dark:bg-slate-950/50 md:bg-transparent md:dark:bg-transparent border border-gris-lavanda/30 dark:border-white/15 md:border-none p-2.5 md:p-2 text-xs font-semibold text-morado dark:text-white focus:ring-1 focus:ring-jade rounded-lg md:rounded cursor-pointer outline-none"
              />
            </td>
            <td class="block md:table-cell p-0 md:p-1">
              <span class="block md:hidden text-[11px] font-bold uppercase tracking-wider text-morado dark:text-slate-300 mb-1">Duración</span>
              <div class="flex items-center gap-1.5 bg-white/75 dark:bg-slate-950/50 md:bg-transparent md:dark:bg-transparent border border-gris-lavanda/30 dark:border-white/15 md:border-none rounded-lg md:rounded px-2 md:px-0">
                <input
                  v-model="fila.duracion"
                  @input="recalcularHorarios(index)"
                  type="number"
                  min="1"
                  placeholder="15"
                  class="w-full md:w-16 min-w-0 bg-transparent border-none py-2.5 md:p-2 text-xs font-semibold dark:text-white focus:ring-1 focus:ring-jade rounded md:text-right outline-none"
                />
                <span class="text-[11px] text-slate-500 dark:text-slate-400 font-medium select-none pr-1 shrink-0">min</span>
              </div>
            </td>
            <td class="block col-span-2 md:table-cell p-0 md:p-1">
              <span class="block md:hidden text-[11px] font-bold uppercase tracking-wider text-morado dark:text-slate-300 mb-1">Actividad</span>
              <input
                v-model="fila.actividad"
                class="w-full min-w-0 bg-white/75 dark:bg-slate-950/50 md:bg-transparent md:dark:bg-transparent border border-gris-lavanda/30 dark:border-white/15 md:border-none p-2.5 md:p-2 focus:ring-1 focus:ring-jade rounded-lg md:rounded dark:text-white dark:placeholder:text-slate-500 outline-none"
                placeholder="Juego o dinámica..."
              />
            </td>
            <td class="block col-span-2 md:table-cell p-0 md:p-1">
              <span class="block md:hidden text-[11px] font-bold uppercase tracking-wider text-morado dark:text-slate-300 mb-1">Materiales</span>
              <input
                v-model="fila.materiales"
                class="w-full min-w-0 bg-white/75 dark:bg-slate-950/50 md:bg-transparent md:dark:bg-transparent border border-gris-lavanda/30 dark:border-white/15 md:border-none p-2.5 md:p-2 focus:ring-1 focus:ring-jade rounded-lg md:rounded dark:text-white dark:placeholder:text-slate-500 outline-none"
                placeholder="Balón, cuerdas..."
              />
            </td>
            <td class="block col-span-2 md:table-cell p-0 md:p-1 md:min-w-[140px]">
              <span class="block md:hidden text-[11px] font-bold uppercase tracking-wider text-morado dark:text-slate-300 mb-1">Responsables</span>
              <div v-if="fila.isOtro" class="flex items-center gap-1.5">
                <input
                  v-model="fila.responsables"
                  type="text"
                  class="w-full min-w-0 bg-white dark:bg-black/40 border border-jade/50 dark:border-jade/30 p-2.5 md:p-1.5 focus:ring-1 focus:ring-jade rounded-lg md:rounded text-xs dark:text-white outline-none"
                  placeholder="Nombre..."
                />
                <button
                  type="button"
                  @click="fila.isOtro = false; fila.responsables = ''"
                  class="text-rose-500 hover:text-rose-700 p-2 md:p-1 rounded-lg hover:bg-rose-500/10 transition-colors outline-none cursor-pointer inline-flex items-center justify-center shrink-0"
                  title="Volver a la lista"
                >
                  <IconTrash size="w-4 h-4 md:w-3.5 md:h-3.5" />
                </button>
              </div>
              <select
                v-else
                v-model="fila.responsables"
                @change="$event.target.value === 'OTRO' && (fila.isOtro = true, fila.responsables = '')"
                class="w-full min-w-0 bg-white/75 dark:bg-slate-950/50 md:bg-transparent md:dark:bg-transparent border border-gris-lavanda/30 dark:border-white/15 md:border-none p-2.5 md:p-1.5 focus:ring-1 focus:ring-jade rounded-lg md:rounded text-xs text-slate-700 dark:text-slate-200 cursor-pointer outline-none"
              >
                <option value="" disabled>Elegir...</option>
                <option v-for="dirigente in store.dirigentes" :key="dirigente" :value="dirigente">
                  {{ dirigente }}
                </option>
                <option value="OTRO" class="font-bold">Otro (escribir)...</option>
              </select>
            </td>
            <td class="block col-span-2 md:table-cell p-0 md:p-1 align-top">
              <span class="block md:hidden text-[11px] font-bold uppercase tracking-wider text-morado dark:text-slate-300 mb-1">Observaciones</span>
              <textarea
                v-model="fila.observaciones"
                class="w-full min-w-0 bg-white/75 dark:bg-slate-950/50 md:bg-transparent md:dark:bg-transparent border border-gris-lavanda/30 dark:border-white/15 md:border-none p-2.5 md:p-2 focus:ring-1 focus:ring-jade rounded-lg md:rounded resize-y min-h-[42px] md:min-h-[38px] text-xs dark:text-white dark:placeholder:text-slate-500 outline-none"
                placeholder="..."
                rows="1"
              ></textarea>
            </td>
            <td class="flex justify-end col-span-2 pt-2 border-t border-gris-lavanda/15 dark:border-white/10 md:table-cell md:border-0 md:p-1 md:text-center">
              <button
                type="button"
                @click="eliminarFila(index)"
                class="text-rose-500 hover:text-rose-700 px-3 py-1.5 md:p-1 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer outline-none inline-flex items-center gap-1.5 justify-center text-xs font-semibold"
                title="Eliminar fila"
              >
                <IconTrash />
                <span class="md:hidden">Eliminar fila</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Botón para añadir fila debajo de la tabla -->
    <div class="mt-4 flex items-center justify-start">
      <button
        type="button"
        @click="agregarFila"
        class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold text-jade dark:text-emerald-400 bg-verde-suave/40 dark:bg-emerald-500/10 hover:bg-verde-suave/80 dark:hover:bg-emerald-500/20 border border-jade/30 dark:border-emerald-500/30 transition-all cursor-pointer shadow-sm active:scale-95"
      >
        <span class="text-base leading-none font-extrabold">+</span>
        Añadir otra fila
      </button>
    </div>
  </div>
</template>
