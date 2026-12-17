import lobatosRaw from '../data/objetivosEducativosLobatos.txt?raw'
import exploradoresRaw from '../data/objetivosEducativosExploradores.txt?raw'
import pionerosRaw from '../data/objetivosEducativosPioneros.txt?raw'
import roversRaw from '../data/objetivosEducativosRovers.txt?raw'

/**
 * Ramas del Movimiento Scout disponibles en el sistema con sus respectivas etapas de desarrollo.
 * @readonly
 */
export const RAMAS = Object.freeze([
  {
    id: 'lobatos',
    nombre: 'Lobatos',
    etapas: [
      { clave: 'media', etiqueta: 'Pata tierna - Saltador' },
      { clave: 'tardia', etiqueta: 'Rastreador - Cazador' }
    ]
  },
  {
    id: 'exploradores',
    nombre: 'Exploradores',
    etapas: [
      { clave: 'media', etiqueta: 'Pista-Senda' },
      { clave: 'tardia', etiqueta: 'Rumbo-Travesía' }
    ]
  },
  {
    id: 'pioneros',
    nombre: 'Pioneros',
    etapas: [
      { clave: 'media', etiqueta: 'Adolescencia' },
      { clave: 'tardia', etiqueta: 'Adolescencia' }
    ]
  },
  {
    id: 'rovers',
    nombre: 'Rovers',
    etapas: [
      { clave: 'media', etiqueta: 'Juventud' },
      { clave: 'tardia', etiqueta: 'Juventud' }
    ]
  }
])

/**
 * Las seis áreas de crecimiento scout.
 * @readonly
 */
export const areasCrecimiento = Object.freeze([
  'Corporalidad',
  'Creatividad',
  'Carácter',
  'Afectividad',
  'Sociabilidad',
  'Espiritualidad'
])

/**
 * Parsea un archivo de texto plano con formato "Área | Etapa | Objetivo"
 * a una estructura de datos categorizada por área y etapa.
 *
 * @param {string} textoPlano Contenido crudo del archivo de texto
 * @returns {Record<string, { media: string[], tardia: string[] }>}
 */
/**
 * Normaliza texto eliminando espacios, mayúsculas y tildes para comparaciones seguras.
 */
const normalizarTexto = (texto) =>
  texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const MAPA_AREAS = Object.fromEntries(
  areasCrecimiento.map((area) => [normalizarTexto(area), area])
)

const MAPA_ETAPAS = {
  media: ['media'],
  tardia: ['tardia'],
  prepubertad: ['media'],
  pubertad: ['tardia'],
  adolescencia: ['media', 'tardia'],
  juventud: ['media', 'tardia']
}

/**
 * Parsea un archivo de texto plano con formato "Área | Etapa | Objetivo"
 * a una estructura de datos categorizada por área y etapa.
 *
 * @param {string} textoPlano Contenido crudo del archivo de texto
 * @returns {Record<string, { media: string[], tardia: string[] }>}
 */
const parsearTextoAObjetivos = (textoPlano) => {
  const areaObj = Object.fromEntries(areasCrecimiento.map((area) => [area, { media: [], tardia: [] }]))

  for (const linea of textoPlano.split(/\r?\n/)) {
    const lineaLimpia = linea.trim()
    if (!lineaLimpia || lineaLimpia.startsWith('#')) continue

    const partes = lineaLimpia.split('|')
    if (partes.length < 3) continue

    const [areaRaw, etapaRaw, ...resto] = partes
    const objetivo = resto.join('|').trim()
    const area = MAPA_AREAS[normalizarTexto(areaRaw)]
    const clavesEtapa = MAPA_ETAPAS[normalizarTexto(etapaRaw)]

    if (area && clavesEtapa && objetivo) {
      for (const clave of clavesEtapa) {
        areaObj[area][clave].push(objetivo)
      }
    }
  }

  return areaObj
}

/**
 * Busca los metadatos de una rama por su ID único.
 * @param {string} id - Identificador de la rama ('lobatos', 'exploradores', etc.)
 * @returns {object} Metadatos de la rama encontrada o Lobatos por defecto
 */
export const obtenerRamaPorId = (id) => RAMAS.find((r) => r.id === id) ?? RAMAS[0]

/**
 * Consolidación de objetivos educativos para las 4 ramas del escultismo.
 * @readonly
 */
export const objetivosPorRama = Object.freeze({
  lobatos: parsearTextoAObjetivos(lobatosRaw),
  exploradores: parsearTextoAObjetivos(exploradoresRaw),
  pioneros: parsearTextoAObjetivos(pionerosRaw),
  rovers: parsearTextoAObjetivos(roversRaw)
})
