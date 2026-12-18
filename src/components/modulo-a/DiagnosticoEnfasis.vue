<script setup>
import { useCicloStore } from '../../stores/cicloStore'
import GlassInput from '../common/GlassInput.vue'
import IconButton from '../common/IconButton.vue'

const store = useCicloStore()

const COLUMNAS = [
  { titulo: 'DIAGNÓSTICO', clave: 'diagnosticos', placeholder: 'Problema detectado...', agregar: () => store.agregarDiagnostico(), eliminar: (id) => store.eliminarDiagnostico(id) },
  { titulo: 'ÉNFASIS', clave: 'enfasis', placeholder: 'Acción para solucionarlo...', agregar: () => store.agregarEnfasis(), eliminar: (id) => store.eliminarEnfasis(id) }
]
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
    <div v-for="col in COLUMNAS" :key="col.clave">
      <div class="flex items-center justify-between mb-4">
        <h4 class="font-display font-bold text-morado tracking-wide">{{ col.titulo }}</h4>
        <IconButton action="add" @click="col.agregar" />
      </div>
      <div class="space-y-3.5">
        <div
          v-for="(item, index) in store[col.clave]"
          :key="item.id"
          class="flex gap-2.5 items-center"
        >
          <span class="text-sm font-bold text-jade shrink-0 w-5 text-right">{{ index + 1 }}.</span>
          <GlassInput v-model="item.texto" :placeholder="col.placeholder" class="flex-1 min-w-0" />
          <IconButton
            v-if="store[col.clave].length > 3"
            action="remove"
            @click="col.eliminar(item.id)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
