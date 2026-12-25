import { useSyncExternalStore } from 'react'

// Décor partagé entre le viewer 3D et la vidéo
let current = 'studio'
const listeners = new Set()
const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
function setEnvironment(key) {
  current = key
  listeners.forEach((fn) => fn())
}
export function useEnvironment() {
  return [useSyncExternalStore(subscribe, () => current), setEnvironment]
}
