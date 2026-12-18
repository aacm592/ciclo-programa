<script setup>
import { onMounted } from 'vue'
import { useCicloStore } from '../../stores/cicloStore'
import GlassInput from '../common/GlassInput.vue'

const store = useCicloStore()

onMounted(() => store.marcarFechaInvalida(false))

// <input type="date"> deja value="" sin emitir cambio cuando la fecha no existe (ej. 31/04)
const verificarFechas = (e, mostrarError) => {
  const invalida = [...e.currentTarget.querySelectorAll('input[type="date"]')].some(
    (el) => el.validity?.badInput
  )
  store.marcarFechaInvalida(invalida, mostrarError)
}
</script>

<template>
  <div :key="store.cicloActivoId" class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div class="space-y-4">
      <GlassInput v-model="store.encabezado.distrito" label="Distrito" />
      <GlassInput v-model="store.encabezado.grupo" label="Grupo" />
      <GlassInput v-model="store.encabezado.tropa" label="Unidad" />
    </div>
    <div class="space-y-4">
      <GlassInput v-model="store.encabezado.cicloNumero" type="number" label="Ciclo N°" />
      <div>
        <div
          class="grid grid-cols-1 sm:grid-cols-2 gap-4"
          @input="verificarFechas($event, false)"
          @change="verificarFechas($event, false)"
          @keyup="verificarFechas($event, false)"
          @focusout="verificarFechas($event, true)"
        >
          <GlassInput v-model="store.encabezado.fechaInicio" type="date" label="Fecha Inicio" />
          <GlassInput v-model="store.encabezado.fechaFin" type="date" label="Fecha Fin" />
        </div>
        <!-- Mensaje de error que aparece solo cuando falla la validación al presionar el botón -->
        <p
          v-if="store.errorGenerarSemanas"
          class="text-xs font-semibold text-rose-500 mt-1.5 pl-1 animate-fade-in"
        >
          {{ store.errorGenerarSemanas }}
        </p>
      </div>
    </div>
  </div>
</template>
