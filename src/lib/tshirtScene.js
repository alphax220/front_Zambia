import * as THREE from 'three'
import { MATERIALS } from '../data/tshirtMaterials'

import { fitScale } from '../data/tshirtSizes'
import { applyEnvironment } from '../data/environments'
import { attachSpray } from './spray'
import { applyDesign } from './designDecal'
import { getTshirt } from './tshirtAssets'

let cache

// Un seul rendu hors écran, partagé par toutes les vidéos de la page
export function loadTshirtScene(width, height) {
  cache ||= create(width, height).catch((err) => {
    cache = undefined
    throw err
  })
  return cache
}

async function create(width, height) {
  let current = await getTshirt('col_rond')
  let wanted = 'col_rond'
  let design
  let spray
  const pivot = new THREE.Group()
  pivot.add(current.object)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width, height)
  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100)
  camera.position.set(0, 0, 4)
  const scene = new THREE.Scene()
  const key = new THREE.DirectionalLight(0xffffff, 1.4)
  key.position.set(2, 3, 4)
  const back = new THREE.DirectionalLight(0xffffff, 0.8)
  back.position.set(-3, 2, -4)
  scene.add(pivot, key, back, new THREE.HemisphereLight(0xffffff, 0x666666, 1.6))

  const render = (angleDeg, color, materialKey, size) => {
    spray ||= attachSpray(current.object, wanted)
    spray.refresh()
    pivot.scale.setScalar(fitScale(size))
    const { material, textures: [diffuse, normal] } = current
    const p = MATERIALS[materialKey] || MATERIALS.coton
    material.color.set(color)
    material.sheenColor.set(color)
    material.roughness = p.roughness
    material.sheen = p.sheen
    material.normalScale.set(p.normal, p.normal)
    diffuse.repeat.set(p.repeat, p.repeat)
    normal.repeat.set(p.repeat, p.repeat)
    pivot.rotation.y = THREE.MathUtils.degToRad(angleDeg)
    renderer.render(scene, camera)
    return renderer.domElement
  }
  render.setEnvironment = (key) => applyEnvironment(scene, key, { background: false })
  render.setDesign = (url) => applyDesign(current.object, (design = url))
  render.setStyle = async (style) => {
    wanted = style
    const next = await getTshirt(style)
    if (wanted !== style) return
    pivot.remove(current.object)
    spray?.detach()
    spray = attachSpray(next.object, style)
    applyDesign(current.object, null)
    current.material.dispose()
    current = next
    pivot.add(current.object)
    await applyDesign(current.object, design)
  }
  return render
}
