import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { MATERIALS, COLORS } from '../data/tshirtMaterials'
import Viewer3D from './Viewer3D'
import { fitScale } from '../data/tshirtSizes'
import { applyDesign } from '../lib/designDecal'
import { ENVIRONMENTS, applyEnvironment } from '../data/environments'
import { useEnvironment } from '../lib/useEnvironment'
import { attachSpray, paint, startStroke, endStroke, useSprayVersion, paintStamp, STAMPS } from '../lib/spray'
import SprayControls from './SprayControls'
import { getTshirt } from '../lib/tshirtAssets'

function applyLook(api, color, materialKey) {
  const p = MATERIALS[materialKey] || MATERIALS.coton
  const m = api.material
  m.color.set(color)
  m.sheenColor.set(color)
  m.roughness = p.roughness
  m.sheen = p.sheen
  m.normalScale.set(p.normal, p.normal)
  api.textures.forEach((t) => t.repeat.set(p.repeat, p.repeat))
}

export default function TshirtModel3D(props) {
  const { colorHex = '#ffffff', material = 'coton', size = 'M', designImage, style = 'col_rond' } = props
  const mountRef = useRef(null)
  const apiRef = useRef(null)
  const sceneRef = useRef(null)
  const [model, setModel] = useState(null)
  const [spraying, setSpraying] = useState(false)
  const [brush, setBrush] = useState({
    tool: 'spray', color: '#e11d48', size: 24, strength: 0.8, angle: 0,
    text: 'ZAMBIA', font: 'Impact, sans-serif', image: null, mirror: false, drips: false,
  })
  const sprayRef = useRef({})
  sprayRef.current = { active: spraying, brush }
  const paintVersion = useSprayVersion()
  const [env, setEnv] = useEnvironment()
  const [color, setColor] = useState(colorHex)
  const [fabric, setFabric] = useState(material)
  const [status, setStatus] = useState('loading') // loading | ready | error

  // Suit les choix faits dans la page produit
  useEffect(() => setColor(colorHex), [colorHex])
  useEffect(() => setFabric(material), [material])

  useEffect(() => {
    const mount = mountRef.current
    let alive = true
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true })
    } catch {
      setStatus('error')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#e9e9e9')
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
    camera.position.set(0, 0, 4)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x666666, 1.6))
    const key = new THREE.DirectionalLight(0xffffff, 1.4)
    key.position.set(2, 3, 4)
    const back = new THREE.DirectionalLight(0xffffff, 0.8)
    back.position.set(-3, 2, -4)
    scene.add(key, back)
    sceneRef.current = scene

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 2
    controls.maxDistance = 7
    controls.autoRotate = true
    controls.addEventListener('start', () => (controls.autoRotate = false))
    sceneRef.controls = controls

    // Peinture : les mouvements sont mis en file puis dessinés une fois par image
    const raycaster = new THREE.Raycaster()
    const queue = []
    let last = null
    let travelled = 0
    let drawn = paintStamp()
    const spot = (x, y, brush) => {
      const view = { width: renderer.domElement.clientWidth, height: renderer.domElement.clientHeight }
      paint(apiRef.current.spray, raycaster, camera, { ...view, x, y }, brush)
      // Symétrie par rapport au milieu de l'écran
      if (brush.mirror) paint(apiRef.current.spray, raycaster, camera, { ...view, x: view.width - x, y }, brush)
    }
    const point = (e) => {
      const rect = renderer.domElement.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
    const flush = () => {
      if (!apiRef.current) return
      const { brush } = sprayRef.current
      const gap = Math.max(2, brush.size * (brush.tool === 'spray' || brush.tool === 'air' ? 0.3 : 0.15))
      let budget = 60
      while (queue.length && budget > 0) {
        const to = queue[0]
        const dx = to.x - last.x
        const dy = to.y - last.y
        const length = Math.hypot(dx, dy)
        if (length < gap) {
          queue.shift()
          continue
        }
        last = { x: last.x + (dx * gap) / length, y: last.y + (dy * gap) / length }
        spot(last.x, last.y, brush)
        budget--
        travelled += gap
        if (brush.drips && brush.tool !== 'eraser' && travelled > 70) {
          travelled = 0
          const drip = { ...brush, tool: 'marker', size: Math.max(1.5, brush.size * 0.08), strength: 1 }
          const end = 20 + Math.random() * 50
          for (let j = 0; j < end; j += 3) spot(last.x, last.y + j, drip)
        }
      }
    }
    let down = false
    const start = (e) => {
      if (!sprayRef.current.active || !e.isPrimary || !apiRef.current) return
      renderer.domElement.setPointerCapture(e.pointerId)
      queue.length = 0
      startStroke()
      down = true
      last = point(e)
      spot(last.x, last.y, sprayRef.current.brush)
    }
    const move = (e) => {
      if (!down || !e.isPrimary || STAMPS.includes(sprayRef.current.brush.tool)) return
      const events = e.getCoalescedEvents?.() || []
      ;(events.length ? events : [e]).forEach((ev) => queue.push(point(ev)))
    }
    const up = (e) => {
      if (!down || !e.isPrimary) return
      while (queue.length) flush()
      down = false
      endStroke()
    }
    sceneRef.frame = () => {
      if (down) {
        flush()
        // Bombe maintenue immobile : la peinture s'accumule
        const { brush } = sprayRef.current
        if (!queue.length && (brush.tool === 'spray' || brush.tool === 'air')) spot(last.x, last.y, brush)
      }
      if (drawn !== paintStamp()) {
        drawn = paintStamp()
        apiRef.current?.spray.refresh()
      }
    }
    const events = { pointerdown: start, pointermove: move, pointerup: up, pointercancel: up }
    Object.entries(events).forEach(([name, fn]) => renderer.domElement.addEventListener(name, fn))

    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = mount
      if (!w || !h) return
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    })
    resize.observe(mount)
    renderer.setAnimationLoop(() => {
      controls.update()
      sceneRef.frame?.()
      renderer.render(scene, camera)
    })

    return () => {
      alive = false
      renderer.setAnimationLoop(null)
      resize.disconnect()
      controls.dispose()
      // La géométrie reste en cache : on ne libère que ce qui est propre à cette vue
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  // Change de modèle avec la coupe, sans recréer la scène
  useEffect(() => {
    let alive = true
    let tshirt
    getTshirt(style)
      .then((loaded) => {
        if (!alive || !sceneRef.current) return
        tshirt = loaded
        tshirt.sizeGroup = new THREE.Group()
        tshirt.sizeGroup.add(tshirt.object)
        sceneRef.current.add(tshirt.sizeGroup)
        tshirt.spray = attachSpray(tshirt.object, style)
        apiRef.current = tshirt
        setModel(tshirt)
        setStatus('ready')
      })
      .catch((err) => {
        console.warn('Modèle FBX introuvable ou illisible :', err)
        if (alive) setStatus('error')
      })
    return () => {
      alive = false
      if (!tshirt) return
      tshirt.spray.detach()
      applyDesign(tshirt.object, null)
      tshirt.sizeGroup.removeFromParent()
      tshirt.material.dispose()
      tshirt.textures.forEach((t) => t.dispose())
      apiRef.current = null
    }
  }, [style])

  useEffect(() => {
    const { controls } = sceneRef
    if (!controls) return
    controls.enabled = !spraying
    if (spraying) controls.autoRotate = false
  }, [spraying])

  useEffect(() => {
    apiRef.current?.spray.refresh()
  }, [paintVersion, model])

  useEffect(() => {
    if (sceneRef.current) applyEnvironment(sceneRef.current, env)
  }, [env])

  useEffect(() => {
    if (apiRef.current) applyLook(apiRef.current, color, fabric)
  }, [color, fabric, model])

  useEffect(() => {
    apiRef.current?.sizeGroup.scale.setScalar(fitScale(size))
  }, [size, model])

  useEffect(() => {
    const object = apiRef.current?.object
    if (object) applyDesign(object, designImage).catch((e) => console.warn('Design non chargé', e))
  }, [designImage, model])

  const environments = (
    <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Ambiance">
      {Object.entries(ENVIRONMENTS).map(([key, e]) => (
        <button
          key={key}
          type="button"
          aria-pressed={env === key}
          onClick={() => setEnv(key)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${env === key ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-200'}`}
        >
          {e.label}
        </button>
      ))}
    </div>
  )

  // Sans modèle, on garde l'ancien aperçu
  if (status === 'error')
    return (
      <div className="p-3">
        <Viewer3D {...props} colorHex={color} material={fabric} environment={env} />
        {environments}
      </div>
    )

  return (
    <div className="w-full p-3">
      <div className="relative">
        <div ref={mountRef} className="w-full aspect-[4/5] rounded-xl overflow-hidden touch-none" />
        {status === 'loading' && (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-gray-500">
            Chargement du modèle 3D…
          </p>
        )}
        <span className="absolute top-3 right-3 bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-full">
          {size}
        </span>
      </div>
      {model?.spray.canPaint ? (
        <SprayControls brush={brush} setBrush={setBrush} active={spraying} setActive={setSpraying} />
      ) : (
        model && <p className="mt-3 text-xs text-gray-500">Spray indisponible : ce modèle n’a pas d’UV.</p>
      )}
      {environments}
      <div className="flex flex-wrap items-center gap-2 mt-3">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Couleur ${c}`}
            aria-pressed={color === c}
            onClick={() => setColor(c)}
            className={`w-8 h-8 rounded-full border border-gray-300 ${color === c ? 'ring-2 ring-offset-2 ring-black' : ''}`}
            style={{ backgroundColor: c }}
          />
        ))}
        <input
          type="color"
          aria-label="Couleur personnalisée"
          value={/^#[0-9a-f]{6}$/i.test(color) ? color : '#ffffff'}
          onChange={(e) => setColor(e.target.value)}
          className="w-9 h-9 cursor-pointer"
        />
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {Object.entries(MATERIALS).map(([key, m]) => (
          <button
            key={key}
            type="button"
            aria-pressed={fabric === key}
            onClick={() => setFabric(key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${fabric === key ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-200'}`}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  )
}
