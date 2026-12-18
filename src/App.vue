<script setup>
import { ref, computed } from 'vue'
import { useCicloStore } from './stores/cicloStore'
import { useTheme } from './composables/useTheme'
import { useExportarPDF } from './composables/useExportarPDF'
import { exportarExcel } from './utils/exportarExcel'
import { vistas } from './config/vistas'
import GlassCard from './components/common/GlassCard.vue'
import GlassButton from './components/common/GlassButton.vue'
import AppNavbar from './components/AppNavbar.vue'
import ModalExportarPDF from './components/shared/ModalExportarPDF.vue'
import ModalOpciones from './components/shared/ModalOpciones.vue'
// Importadas (no en /public) para que viajen dentro del HTML único: en móviles el archivo
// se abre vía content:// y las rutas relativas a imágenes vecinas no resuelven.
import bgLight from './assets/bg-light.jpeg'
import bgDark from './assets/bg-landing.jpeg'

const store = useCicloStore()
const { isDarkMode } = useTheme()
const { exportarPDF, exportarConCuadernillo } = useExportarPDF()

const menuAbierto = ref(null)
const modalPdfAbierto = ref(false)
const exportandoPdf = ref(false)

const abrirModalPDF = () => {
  if (!store.cronograma.length) {
    alert('Primero debes generar el cronograma en el Módulo B antes de exportar el documento.')
    return
  }
  modalPdfAbierto.value = true
}

const manejarExportarSolo = () => {
  exportarPDF()
  modalPdfAbierto.value = false
}

const manejarExportarFusionado = async ({ archivo, paginaInicio, cantidadEliminar }) => {
  exportandoPdf.value = true
  try {
    await exportarConCuadernillo(archivo, paginaInicio, cantidadEliminar)
    modalPdfAbierto.value = false
  } catch (err) {
    console.error('[ModalExportarPDF] Error al fusionar:', err)
    alert('No se pudo fusionar el PDF. Verifica que el archivo no esté protegido con contraseña.')
  } finally {
    exportandoPdf.value = false
  }
}

const toggleMenu = (label) => {
  menuAbierto.value = menuAbierto.value === label ? null : label
}

const vista = computed(() => vistas[store.vistaActual] ?? vistas.landing)

const ejecutar = (accion) => {
  menuAbierto.value = null
  accion.run({ store, abrirModalPDF, exportarExcel })
}
</script>

<template>
  <div class="relative isolate min-h-dvh px-4 py-5 sm:p-6 md:p-10">
    <div
      aria-hidden="true"
      class="no-print fixed inset-0 -z-10 bg-[#f8fafc] bg-cover bg-center pointer-events-none"
      :style="{ backgroundImage: `url(${bgLight})` }"
    />
    <div
      aria-hidden="true"
      :class="[
        'no-print fixed inset-0 -z-10 bg-[#0b1120] bg-cover bg-center pointer-events-none transition-opacity duration-500 ease-in-out motion-reduce:transition-none',
        isDarkMode ? 'opacity-100' : 'opacity-0'
      ]"
      :style="{ backgroundImage: `linear-gradient(rgba(9, 13, 28, 0.5), rgba(9, 13, 28, 0.6)), url(${bgDark})` }"
    />
    <div class="max-w-6xl mx-auto space-y-6 md:space-y-8">
      <AppNavbar />

      <transition name="fade-slide" mode="out-in">
        <div :key="store.vistaActual">
          <GlassCard v-if="vista.card" :title="vista.title" :subtitle="vista.subtitle">
            <div class="mt-6">
              <component :is="vista.component" />
            </div>

            <template #header-actions>
              <div class="flex flex-wrap gap-2.5 sm:gap-3 w-full sm:w-auto [&>*]:flex-1 [&>*]:min-w-[120px] sm:[&>*]:flex-none sm:[&>*]:min-w-0 [&_button]:w-full">
                <template v-for="accion in vista.acciones" :key="accion.label">
                  <GlassButton v-if="!accion.opciones" :variant="accion.variant" @click="ejecutar(accion)">
                    {{ accion.label }}
                  </GlassButton>

                  <div v-else class="relative">
                    <GlassButton :variant="accion.variant" @click="toggleMenu(accion.label)">
                      {{ accion.label }} ▾
                    </GlassButton>

                    <div
                      v-if="menuAbierto === accion.label"
                      @mouseleave="menuAbierto = null"
                      class="absolute right-0 mt-2 w-full min-w-48 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-xl shadow-lg border border-gris-lavanda/30 dark:border-white/10 z-50 overflow-hidden flex flex-col"
                    >
                      <button
                        v-for="opcion in accion.opciones"
                        :key="opcion.label"
                        @click="ejecutar(opcion)"
                        class="text-left px-4 py-3 text-sm font-bold hover:bg-slate-100 dark:hover:bg-white/10 transition-colors border-b last:border-b-0 border-gris-lavanda/10 dark:border-white/5"
                        :class="opcion.colorClass || 'text-morado dark:text-white'"
                      >
                        {{ opcion.label }}
                      </button>
                    </div>
                  </div>
                </template>
              </div>
            </template>
          </GlassCard>

          <div v-else :class="vista.wrapperClass">
            <component :is="vista.component" />
          </div>
        </div>
      </transition>
    </div>
  </div>

  <ModalExportarPDF
    :show="modalPdfAbierto"
    :cargando="exportandoPdf"
    @cerrar="modalPdfAbierto = false"
    @exportar-solo="manejarExportarSolo"
    @exportar-fusionado="manejarExportarFusionado"
  />

  <ModalOpciones
    :show="store.modalOpcionesAbierto"
    @close="store.modalOpcionesAbierto = false"
  />
</template>
