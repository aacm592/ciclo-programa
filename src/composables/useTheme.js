import { ref, watch, watchEffect } from 'vue'

const STORAGE_KEY = 'theme'

/** Preferencia guardada o, si no hay, la del sistema operativo. */
const resolverTemaInicial = () => {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY)
    if (guardado !== null) return guardado === 'dark'
  } catch {}
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

// Estado singleton compartido por toda la aplicación
const isDarkMode = ref(resolverTemaInicial())

// La clase se aplica de inmediato (evita parpadeo); la preferencia solo se guarda al cambiarla
watchEffect(() => document.documentElement.classList.toggle('dark', isDarkMode.value))
watch(isDarkMode, (dark) => {
  try {
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {}
})

export function useTheme() {
  return { isDarkMode, toggleTheme: () => (isDarkMode.value = !isDarkMode.value) }
}
