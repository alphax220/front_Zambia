import * as THREE from 'three'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'

const textures = new Map()
function loadDesign(url) {
  if (!textures.has(url)) {
    const promise = new THREE.TextureLoader().loadAsync(url).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace
      return t
    })
    promise.catch(() => textures.delete(url))
    textures.set(url, promise)
  }
  return textures.get(url)
}

function removeDecals(object) {
  for (const d of [...object.children].filter((c) => c.userData.decal)) {
    d.geometry.dispose()
    d.material.dispose()
    object.remove(d)
  }
}

// Projette le design sur la poitrine, en suivant le volume du modèle
export async function applyDesign(object, url) {
  object.userData.designUrl = url
  removeDecals(object)
  if (!url) return
  const texture = await loadDesign(url)
  if (object.userData.designUrl !== url) return // un autre design a été choisi entre-temps
  removeDecals(object)

  // Calcul fait modèle de face, sans rotation ni échelle
  const { parent } = object
  const saved = { p: object.position.clone(), r: object.rotation.clone(), s: object.scale.clone() }
  parent?.remove(object)
  object.position.set(0, 0, 0)
  object.rotation.set(0, 0, 0)
  object.scale.set(1, 1, 1)
  object.updateMatrixWorld(true)

  const meshes = []
  object.traverse((o) => o.isMesh && !o.userData.spray && meshes.push(o))
  const box = new THREE.Box3().setFromObject(object)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const origin = new THREE.Vector3(center.x, center.y + size.y * 0.08, box.max.z + 1)
  const hit = new THREE.Raycaster(origin, new THREE.Vector3(0, 0, -1)).intersectObjects(meshes, false)[0]

  if (hit) {
    const width = size.x * 0.32
    const height = width * (texture.image.height / texture.image.width || 1)
    const area = new THREE.Vector3(width, height, size.z * 0.5)
    for (const mesh of meshes) {
      const geometry = new DecalGeometry(mesh, hit.point, new THREE.Euler(), area)
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        roughness: 0.8,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      })
      const decal = new THREE.Mesh(geometry, material)
      decal.userData.decal = true
      object.add(decal)
    }
  }

  object.position.copy(saved.p)
  object.rotation.copy(saved.r)
  object.scale.copy(saved.s)
  parent?.add(object)
}
