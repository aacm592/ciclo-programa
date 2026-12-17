import lobatosRaw from '../data/objetivosEducativosLobatos.txt?raw'
import exploradoresRaw from '../data/objetivosEducativosExploradores.txt?raw'
import pionerosRaw from '../data/objetivosEducativosPioneros.txt?raw'
import roversRaw from '../data/objetivosEducativosRovers.txt?raw'

export const RAMAS = Object.freeze([
  { id: 'lobatos', nombre: 'Lobatos', etapas: [{ clave: 'media', etiqueta: 'Pata tierna - Saltador' }, { clave: 'tardia', etiqueta: 'Rastreador - Cazador' }] },
  { id: 'exploradores', nombre: 'Exploradores', etapas: [{ clave: 'media', etiqueta: 'Pista-Senda' }, { clave: 'tardia', etiqueta: 'Rumbo-Travesía' }] },
  { id: 'pioneros', nombre: 'Pioneros', etapas: [{ clave: 'media', etiqueta: 'Adolescencia' }, { clave: 'tardia', etiqueta: 'Adolescencia' }] },
  { id: 'rovers', nombre: 'Rovers', etapas: [{ clave: 'media', etiqueta: 'Juventud' }, { clave: 'tardia', etiqueta: 'Juventud' }] }
])

export const areasCrecimiento = Object.freeze([
  'Corporalidad', 'Creatividad', 'Carácter', 'Afectividad', 'Sociabilidad', 'Espiritualidad'
])

const normalizarTexto = (texto) =>
  texto.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const MAPA_AREAS = Object.fromEntries(areasCrecimiento.map((area) => [normalizarTexto(area), area]))

const MAPA_ETAPAS = {
  media: ['media'],
  tardia: ['tardia'],
  prepubertad: ['media'],
  pubertad: ['tardia'],
  adolescencia: ['media', 'tardia'],
  juventud: ['media', 'tardia']
}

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
      for (const clave of clavesEtapa) areaObj[area][clave].push(objetivo)
    }
  }
  return areaObj
}

export const obtenerRamaPorId = (id) => RAMAS.find((r) => r.id === id) ?? RAMAS[0]

export const objetivosPorRama = Object.freeze({
  lobatos: parsearTextoAObjetivos(lobatosRaw),
  exploradores: parsearTextoAObjetivos(exploradoresRaw),
  pioneros: parsearTextoAObjetivos(pionerosRaw),
  rovers: parsearTextoAObjetivos(roversRaw)
})
