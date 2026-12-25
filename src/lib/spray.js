import * as THREE from 'three'
import { useSyncExternalStore } from 'react'
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh'

const N = 1024
const layers = new Map() // une couche de peinture par coupe et par pièce du modèle
let past = []
let future = []
let stroke = null
let stamp = 0 // change à chaque touche de peinture
let version = 0 // change à la fin d'un geste (évite de redessiner React en continu)
const listeners = new Set()
const changed = () => {
  stamp++
  version++
  listeners.forEach((fn) => fn())
}
const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const useSprayVersion = () => useSyncExternalStore(subscribe, () => version)
export const paintStamp = () => stamp

function layer(key) {
  if (!layers.has(key)) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = N
    layers.set(key, canvas)
  }
  return layers.get(key)
}
const context = (key) => layer(key).getContext('2d', { willReadFrequently: true })

export function attachSpray(object, style) {
  const meshes = []
  object.traverse((o) => o.isMesh && !o.userData.decal && !o.userData.spray && meshes.push(o))
  const overlays = meshes
    .filter((mesh) => mesh.geometry.attributes.uv)
    .map((mesh, i) => {
      const key = `${style}:${i}`
      const map = new THREE.CanvasTexture(layer(key))
      map.colorSpace = THREE.SRGBColorSpace
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      const material = new THREE.MeshStandardMaterial({
        map,
        transparent: true,
        roughness: 0.7,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -8,
      })
      // Index spatial : le repérage du point touché devient quasi instantané
      mesh.geometry.boundsTree ||= new MeshBVH(mesh.geometry, { indirect: true })
      const overlay = new THREE.Mesh(mesh.geometry, material)
      overlay.raycast = acceleratedRaycast
      overlay.userData = { spray: true, key }
      overlay.renderOrder = 2
      mesh.add(overlay)
      return overlay
    })
  return {
    canPaint: overlays.length > 0,
    refresh: () => overlays.forEach((o) => (o.material.map.needsUpdate = true)),
    detach: () =>
      overlays.forEach((o) => {
        o.removeFromParent()
        o.material.map.dispose()
        o.material.dispose()
      }),
    overlays,
  }
}

// Passage écran -> texture autour du point touché : formes et texte restent à l'endroit
function screenToTexture(hit, camera, width, height) {
  const { position, uv } = hit.object.geometry.attributes
  const ids = [hit.face.a, hit.face.b, hit.face.c]
  const [p0, p1, p2] = ids.map((i) => {
    const v = new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(hit.object.matrixWorld).project(camera)
    return { x: (v.x * width) / 2, y: (-v.y * height) / 2 }
  })
  const [t0, t1, t2] = ids.map((i) => ({ x: uv.getX(i) * N, y: -uv.getY(i) * N }))
  const sx = p1.x - p0.x, sy = p1.y - p0.y, qx = p2.x - p0.x, qy = p2.y - p0.y
  const ux = t1.x - t0.x, uy = t1.y - t0.y, vx = t2.x - t0.x, vy = t2.y - t0.y
  const det = sx * qy - qx * sy
  if (Math.abs(det) < 1e-9) return null
  const m = [(ux * qy - vx * sy) / det, (uy * qy - vy * sy) / det, (vx * sx - ux * qx) / det, (vy * sx - uy * qx) / det]
  return Math.max(...m.map(Math.abs)) < 40 ? m : null // ignore les faces vues par la tranche
}

// Forme dessinée en pixels écran, centrée sur (0, 0)
function draw(ctx, brush, r) {
  ctx.beginPath()
  if (brush.tool === 'spray') {
    const dots = Math.min(220, Math.max(20, Math.round(r * r * 0.2)))
    for (let i = 0; i < dots; i++) {
      const a = Math.random() * Math.PI * 2
      const d = Math.random() * r
      ctx.rect(Math.cos(a) * d, Math.sin(a) * d, 1.2, 1.2)
    }
  } else if (brush.tool === 'air') {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, brush.color)
    g.addColorStop(1, `${brush.color}00`)
    ctx.fillStyle = g
    ctx.arc(0, 0, r, 0, Math.PI * 2)
  } else if (brush.tool === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2
      const d = i % 2 ? r * 0.45 : r
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d)
    }
  } else if (brush.tool === 'heart') {
    ctx.moveTo(0, r * 0.9)
    ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.7, -r * 1.2, 0, -r * 0.4)
    ctx.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.6, -r * 0.2, 0, r * 0.9)
  } else if (brush.tool === 'text') {
    ctx.font = `900 ${r}px ${brush.font}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(brush.text, 0, 0)
  } else if (brush.tool === 'image') {
    const img = brush.image
    if (img) {
      const k = (r * 2) / Math.max(img.width, img.height)
      ctx.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k)
    }
  } else {
    ctx.arc(0, 0, r, 0, Math.PI * 2) // marqueur et gomme
  }
  ctx.fill()
}

export const STAMPS = ['star', 'heart', 'text', 'image'] // posés une fois par clic

export const startStroke = () => (stroke = new Map())

export function endStroke() {
  if (stroke?.size) {
    past = [...past, stroke].slice(-15)
    future = []
  }
  stroke = null
  changed()
}

// x, y : position en pixels dans le rendu
export function paint(spray, raycaster, camera, { x, y, width, height }, brush) {
  raycaster.setFromCamera(new THREE.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera)
  raycaster.firstHitOnly = true
  const hit = raycaster.intersectObjects(spray.overlays, false)[0]
  if (!hit?.uv) return
  const m = screenToTexture(hit, camera, width, height)
  if (!m) return
  const { key } = hit.object.userData
  const ctx = context(key)
  if (stroke && !stroke.has(key)) stroke.set(key, ctx.getImageData(0, 0, N, N))
  const wrap = (v) => THREE.MathUtils.euclideanModulo(v, 1) * N
  ctx.save()
  ctx.setTransform(...m, wrap(hit.uv.x), N - wrap(hit.uv.y))
  ctx.rotate(((brush.angle || 0) * Math.PI) / 180)
  ctx.globalAlpha = brush.strength
  if (brush.tool === 'eraser') ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = brush.color
  draw(ctx, brush, brush.size)
  ctx.restore()
  stamp++
}

function swap(from, to) {
  const step = from.pop()
  if (!step) return
  const inverse = new Map()
  step.forEach((image, key) => {
    const ctx = context(key)
    inverse.set(key, ctx.getImageData(0, 0, N, N))
    ctx.putImageData(image, 0, 0)
  })
  to.push(inverse)
  changed()
}
export const undo = () => swap(past, future)
export const redo = () => swap(future, past)

export function clearPaint() {
  startStroke()
  layers.forEach((_, key) => {
    const ctx = context(key)
    stroke.set(key, ctx.getImageData(0, 0, N, N))
    ctx.clearRect(0, 0, N, N)
  })
  endStroke()
}
