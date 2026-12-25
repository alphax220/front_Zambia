import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'

const DIR = `${import.meta.env.BASE_URL}models/tshirt/`
// Un fichier par coupe ; tshirt.fbx sert de secours
const FILES = { col_rond: 'col-rond', col_v: 'col-v', oversize: 'oversize', polo: 'polo' }
const cache = new Map() // gardé en mémoire tant que l'onglet reste ouvert

function once(key, load) {
  if (!cache.has(key)) {
    const promise = load()
    promise.catch(() => cache.delete(key)) // permet de réessayer
    cache.set(key, promise)
  }
  return cache.get(key)
}

function loadModel(file) {
  return once(file, async () => {
    const model = await new FBXLoader().loadAsync(`${DIR}${file}.fbx`)
    // Centrage et mise à l'échelle faits une seule fois
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    const scale = 2 / Math.max(size.x, size.y, size.z)
    model.scale.multiplyScalar(scale)
    model.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(scale))
    return model
  })
}

function loadTextures() {
  return once('textures', async () => {
    const loader = new THREE.TextureLoader()
    const [diffuse, normal] = await Promise.all([loader.loadAsync(`${DIR}diffuse.jpg`), loader.loadAsync(`${DIR}normal.jpg`)])
    diffuse.colorSpace = THREE.SRGBColorSpace
    for (const t of [diffuse, normal]) t.wrapS = t.wrapT = THREE.RepeatWrapping
    return { diffuse, normal }
  })
}

// Copie légère : géométrie et images partagées, matériau propre à chaque vue
export async function getTshirt(style) {
  const model = FILES[style] ? loadModel(FILES[style]).catch(() => loadModel('tshirt')) : loadModel('tshirt')
  const [source, assets] = await Promise.all([model, loadTextures()])
  const diffuse = assets.diffuse.clone()
  const normal = assets.normal.clone()
  const material = new THREE.MeshPhysicalMaterial({ map: diffuse, normalMap: normal, side: THREE.DoubleSide })
  const object = clone(source)
  object.traverse((o) => {
    if (o.isMesh) o.material = material
  })
  return { object, material, textures: [diffuse, normal] }
}
