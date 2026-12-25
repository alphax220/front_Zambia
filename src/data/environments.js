import * as THREE from 'three'

// light : multiplicateur d'intensité ; sun / sky : couleurs de la lumière
export const ENVIRONMENTS = {
  studio: { label: 'Studio', background: '#e9e9e9', light: 1, sun: '#ffffff', sky: '#ffffff' },
  jour: { label: 'Plein jour', background: '#cfe6f7', light: 1.25, sun: '#fff1d6', sky: '#bfdcff' },
  soir: { label: 'Soirée', background: '#2b2233', light: 0.75, sun: '#ff9e5e', sky: '#7d78c8' },
  boutique: { label: 'Boutique', image: 'boutique.jpg', background: '#8b6444', light: 1, sun: '#ffe9c8', sky: '#ffffff' },
  rue: { label: 'Rue', image: 'rue.jpg', background: '#9fb4c4', light: 1.15, sun: '#fff4e0', sky: '#cfe2ff' },
  plage: { label: 'Plage', image: 'plage.jpg', background: '#a66e78', light: 0.9, sun: '#ffb06e', sky: '#b9a0e0' },
  noir: { label: 'Noir premium', image: 'noir.jpg', background: '#121215', light: 1.1, sun: '#ffffff', sky: '#aab4cc' },
  neutre: { label: 'Sans lumière', background: '#e9e9e9', flat: true },
}

const textures = new Map()
function backgroundTexture(file) {
  if (!textures.has(file)) {
    const t = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}backgrounds/${file}`, undefined, undefined, () =>
      textures.delete(file)
    )
    t.colorSpace = THREE.SRGBColorSpace
    textures.set(file, t)
  }
  return textures.get(file)
}

const images = new Map()
export function backgroundImage(file, onReady) {
  let img = images.get(file)
  if (!img) {
    img = new Image()
    img.src = `${import.meta.env.BASE_URL}backgrounds/${file}`
    images.set(file, img)
  }
  if (img.complete && img.naturalWidth) return img
  img.addEventListener('load', onReady, { once: true })
  return null
}

export function applyEnvironment(scene, key, { background = true } = {}) {
  const env = ENVIRONMENTS[key] || ENVIRONMENTS.studio
  if (background) scene.background = env.image ? backgroundTexture(env.image) : new THREE.Color(env.background)
  let ambient
  scene.traverse((o) => {
    if (!o.isLight) return
    o.userData.base ??= { intensity: o.intensity, color: o.color.clone() }
    const { intensity, color } = o.userData.base
    o.intensity = env.flat ? 0 : intensity * env.light
    o.color.copy(color)
    if (o.isDirectionalLight) o.color.multiply(new THREE.Color(env.sun || '#ffffff'))
    if (o.isHemisphereLight) o.color.multiply(new THREE.Color(env.sky || '#ffffff'))
    if (o.isAmbientLight) ambient = o
  })
  // Sans lumière : un éclairage uniforme, donc ni ombres ni reflets directionnels
  if (env.flat) {
    if (!ambient) scene.add((ambient = new THREE.AmbientLight(0xffffff, 0)))
    ambient.userData.base ??= { intensity: 0, color: new THREE.Color(0xffffff) }
    ambient.intensity = 1
    ambient.color.set(0xffffff)
  }
}
