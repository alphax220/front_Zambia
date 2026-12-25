import { useRef, useEffect, useState } from 'react'
import { RotateCcw, Pause, Play, Move3D } from 'lucide-react'
import { applyEnvironment } from '../data/environments'
import { applyDesign } from '../lib/designDecal'
import { sizeScale } from '../data/tshirtSizes'
import { useLang } from '../contexts/LanguageContext'

function normalizeHex(hex) {
  if (!hex) return '#111111'
  let h = String(hex).replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#111111'
  return `#${h}`
}

function shadeHex(hex, amt) {
  const h = normalizeHex(hex).slice(1)
  let r = parseInt(h.slice(0, 2), 16)
  let g = parseInt(h.slice(2, 4), 16)
  let b = parseInt(h.slice(4, 6), 16)
  r = Math.min(255, Math.max(0, r + amt))
  g = Math.min(255, Math.max(0, g + amt))
  b = Math.min(255, Math.max(0, b + amt))
  return `rgb(${r},${g},${b})`
}

/** Paramètres visuels selon matière + grammage — bien différenciés */
function fabricParams(material, grammage) {
  const m = (material || 'coton').toLowerCase()
  let roughness = 0.78
  let metalness = 0.0
  let sheen = 0.05
  let sheenColor = '#ffffff'
  let drape = 0.5
  let thickness = 0.12
  let fabricLabel = 'coton'

  if (m.includes('lin')) {
    roughness = 0.92
    sheen = 0.02
    drape = 0.75
    thickness = 0.07
    fabricLabel = 'lin'
  } else if (m.includes('polyester') || m.includes('nylon')) {
    roughness = 0.38
    metalness = 0.08
    sheen = 0.35
    drape = 0.3
    thickness = 0.08
    fabricLabel = m.includes('nylon') ? 'nylon' : 'polyester'
  } else if (m.includes('stretch')) {
    roughness = 0.48
    sheen = 0.2
    drape = 0.2
    thickness = 0.1
    fabricLabel = 'stretch'
  } else if (m.includes('bio')) {
    roughness = 0.82
    sheen = 0.04
    drape = 0.55
    thickness = 0.11
    fabricLabel = 'coton bio'
  } else {
    // coton classique
    roughness = 0.75
    sheen = 0.06
    drape = 0.48
    thickness = 0.11
    fabricLabel = 'coton'
  }

  const g = Number(grammage) || 180
  if (g >= 200) {
    thickness += 0.05
    drape *= 0.6
    roughness = Math.min(0.97, roughness + 0.1)
  } else if (g <= 150) {
    thickness = Math.max(0.05, thickness - 0.03)
    drape = Math.min(1, drape * 1.3)
    roughness = Math.max(0.28, roughness - 0.1)
  }

  return { roughness, metalness, sheen, sheenColor, drape, thickness, grammage: g, fabricLabel }
}

/**
 * Viewer 3D tee-shirt réaliste
 * - Forme inspirée des maquettes front / côté / dos
 * - Rotation libre souris + tactile (yaw + pitch)
 * - Matériaux différenciés (coton, lin, polyester/nylon, stretch)
 */
export default function Viewer3D({
  colorHex = '#111111',
  colorName = 'Noir',
  material = 'coton',
  style = 'col_rond',
  grammage = 180,
  size = 'M',
  designImage,
  environment = 'studio',
}) {
  const { lang } = useLang()
  const mountRef = useRef(null)
  const canvasRef = useRef(null)
  const rafRef = useRef(0)
  const angleYRef = useRef(25)
  const angleXRef = useRef(-8)
  const autoRef = useRef(true)
  const dragRef = useRef({ active: false, x: 0, y: 0 })
  const threeApi = useRef(null)
  const propsRef = useRef({ colorHex, material, style, grammage, size, designImage, environment })

  const [spinning, setSpinning] = useState(true)
  const [mode, setMode] = useState('loading')

  propsRef.current = { colorHex, material, style, grammage, size }

  const color = normalizeHex(colorHex)
  const fabric = fabricParams(material, grammage)

  const qualityLabel = () => {
    if (fabric.grammage >= 200) return lang === 'en' ? 'Heavy · Premium' : 'Épais · Premium'
    if (fabric.grammage >= 160) return lang === 'en' ? 'Standard · Comfort' : 'Standard · Confort'
    return lang === 'en' ? 'Light · Summer' : 'Léger · Été'
  }

  const materialFeel = () => {
    const m = fabric.fabricLabel
    if (lang === 'en') {
      if (m === 'lin') return 'Matte · Airy weave'
      if (m === 'polyester' || m === 'nylon') return 'Smooth · Subtle sheen'
      if (m === 'stretch') return 'Soft stretch · Fitted'
      if (m === 'coton bio') return 'Organic · Soft hand'
      return 'Cotton · Natural hand'
    }
    if (m === 'lin') return 'Mat · Tissage aéré'
    if (m === 'polyester' || m === 'nylon') return 'Lisse · Léger reflet'
    if (m === 'stretch') return 'Souple · Ajuste'
    if (m === 'coton bio') return 'Bio · Toucher doux'
    return 'Coton · Toucher naturel'
  }

  const L =
    lang === 'en'
      ? {
          drag: 'Drag / touch to rotate in all directions',
          g: 'Weight',
          m: 'Material',
          s: 'Style',
          q: 'Color',
          feel: 'Fabric feel',
          loading: 'Loading 3D…',
        }
      : {
          drag: 'Glissez / touchez pour tourner dans tous les sens',
          g: 'Grammage',
          m: 'Matière',
          s: 'Style',
          q: 'Couleur',
          feel: 'Rendu matière',
          loading: 'Chargement 3D…',
        }

  const styleLabels = {
    col_rond: lang === 'en' ? 'Crew neck' : 'Col rond',
    col_v: lang === 'en' ? 'V-neck' : 'Col en V',
    oversize: 'Oversize',
    polo: 'Polo',
  }

  // ── Canvas 2.5D réaliste (fallback + aperçu) ───────────────────────
  const paintCanvas = () => {
    const canvas = canvasRef.current
    const mount = mountRef.current
    if (!canvas || !mount) return

    const w = Math.max(mount.clientWidth || 300, 200)
    const h = Math.max(mount.clientHeight || 360, 240)
    if (canvas.width !== w) canvas.width = w
    if (canvas.height !== h) canvas.height = h

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { colorHex: cHex, material: mat, style: st, grammage: gr, size: sz } = propsRef.current
    const col = normalizeHex(cHex)
    const fab = fabricParams(mat, gr)
    const oversize = st === 'oversize'
    const vneck = st === 'col_v'
    const polo = st === 'polo'

    // Fond studio
    const bg = ctx.createRadialGradient(w / 2, h * 0.38, 8, w / 2, h * 0.55, w * 0.8)
    bg.addColorStop(0, '#f8f8f8')
    bg.addColorStop(1, '#cfcfcf')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    const yaw = (angleYRef.current * Math.PI) / 180
    const pitch = (angleXRef.current * Math.PI) / 180
    const side = Math.sin(yaw)
    const front = Math.cos(yaw)
    const up = Math.sin(pitch)

    // Ombre au sol
    ctx.fillStyle = `rgba(0,0,0,${0.12 + fab.thickness * 0.25})`
    ctx.beginPath()
    ctx.ellipse(
      w / 2 + side * 8,
      h * 0.88 - up * 6,
      w * (0.22 + fab.thickness * 0.35),
      h * 0.03,
      0,
      0,
      Math.PI * 2
    )
    ctx.fill()

    const cx = w / 2
    const cy = h * 0.44 - up * h * 0.06
    const scale = (oversize ? 1.15 : polo ? 0.96 : 1) * (sizeScale(sz) / 1.1)
    const bw = w * 0.4 * scale
    const bh = h * 0.52 * scale
    const widthScale = 0.42 + Math.abs(front) * 0.58
    const skew = side * 0.28

    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(widthScale, 1 - Math.abs(up) * 0.08)
    ctx.transform(1, 0, skew, 1, 0, 0)

    const bodyCol = front >= -0.15 ? col : shadeHex(col, -28)
    drawRealisticTee(ctx, bodyCol, bw, bh, {
      vneck,
      polo,
      oversize,
      isBack: front < -0.2,
      sideView: Math.abs(side) > 0.65,
      drape: fab.drape,
      thickness: fab.thickness,
      sheen: fab.sheen,
      roughness: fab.roughness,
      time: angleYRef.current * 0.015,
      fabricLabel: fab.fabricLabel,
    })
    ctx.restore()
  }

  const drawRealisticTee = (ctx, col, bw, bh, opt) => {
    const {
      vneck,
      polo,
      oversize,
      isBack,
      sideView,
      drape,
      thickness,
      sheen,
      roughness,
      time,
      fabricLabel,
    } = opt
    const wave = (y, amp) => Math.sin(y * 5.5 + time) * amp * drape * 0.6

    const L = -bw / 2
    const R = bw / 2
    const shoulderY = -bh * 0.38
    const hemY = bh * 0.48
    const sleeveOut = oversize ? 1.05 : 0.98
    const sleeveDrop = oversize ? 0.2 : 0.16

    ctx.beginPath()

    // Épaule gauche → col
    ctx.moveTo(L * 0.32 + wave(-0.4, 2.5), shoulderY)

    if (vneck) {
      ctx.quadraticCurveTo(L * 0.12, -bh * 0.48, L * 0.04, -bh * 0.38)
      ctx.lineTo(0, -bh * 0.28)
      ctx.lineTo(R * 0.04, -bh * 0.38)
      ctx.quadraticCurveTo(R * 0.12, -bh * 0.48, R * 0.32 + wave(-0.4, 2.5), shoulderY)
    } else if (polo) {
      ctx.lineTo(L * 0.14, -bh * 0.48)
      ctx.lineTo(L * 0.14, -bh * 0.4)
      ctx.lineTo(R * 0.14, -bh * 0.4)
      ctx.lineTo(R * 0.14, -bh * 0.48)
      ctx.lineTo(R * 0.32 + wave(-0.4, 2.5), shoulderY)
    } else {
      // Col rond réaliste
      ctx.quadraticCurveTo(L * 0.1, -bh * 0.52, 0, -bh * 0.44)
      ctx.quadraticCurveTo(R * 0.1, -bh * 0.52, R * 0.32 + wave(-0.4, 2.5), shoulderY)
    }

    // Manche droite (forme tee-shirt court)
    ctx.quadraticCurveTo(R * 0.72, -bh * 0.34, R * sleeveOut, -bh * 0.22)
    ctx.quadraticCurveTo(R * 1.02, -bh * (0.1 + sleeveDrop * 0.25), R * 0.58 + wave(0, 3), -bh * 0.04)

    // Flanc droit
    for (let i = 0; i <= 8; i++) {
      const t = i / 8
      const y = -bh * 0.04 + t * (hemY + bh * 0.04)
      const taper = sideView ? 0.35 : 0.48 - t * 0.04
      const x = R * taper + wave(t, 4)
      ctx.lineTo(x, y)
    }

    // Ourlet ondulé
    for (let i = 0; i <= 12; i++) {
      const t = i / 12
      const x = R * 0.44 - t * bw * 0.88
      const y = hemY + Math.sin(t * Math.PI * 2.5 + time) * (2.5 + drape * 3.5)
      ctx.lineTo(x, y)
    }

    // Flanc gauche
    for (let i = 8; i >= 0; i--) {
      const t = i / 8
      const y = -bh * 0.04 + t * (hemY + bh * 0.04)
      const taper = sideView ? 0.35 : 0.48 - t * 0.04
      const x = L * taper + wave(t + 1.2, 4)
      ctx.lineTo(x, y)
    }

    // Manche gauche
    ctx.quadraticCurveTo(L * 1.02, -bh * (0.1 + sleeveDrop * 0.25), L * sleeveOut, -bh * 0.22)
    ctx.quadraticCurveTo(L * 0.72, -bh * 0.34, L * 0.32 + wave(-0.4, 2.5), shoulderY)
    ctx.closePath()

    // Remplissage tissu selon matière
    const g = ctx.createLinearGradient(-bw * 0.4, -bh * 0.5, bw * 0.5, bh * 0.5)
    const lightBoost = Math.round(sheen * 50 + (1 - roughness) * 20)
    g.addColorStop(0, shadeHex(col, 12 + lightBoost))
    g.addColorStop(0.35, col)
    g.addColorStop(0.7, shadeHex(col, -12 - thickness * 30))
    g.addColorStop(1, shadeHex(col, -28 - thickness * 40))
    ctx.fillStyle = g
    ctx.fill()

    // Texture matière
    ctx.save()
    ctx.clip()
    if (fabricLabel === 'lin') {
      // Trame croisée lin
      ctx.globalAlpha = 0.07
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 0.8
      for (let i = -bh; i < bh; i += 5) {
        ctx.beginPath()
        ctx.moveTo(-bw, i)
        ctx.lineTo(bw, i + 8)
        ctx.stroke()
      }
      for (let i = -bw; i < bw; i += 6) {
        ctx.beginPath()
        ctx.moveTo(i, -bh)
        ctx.lineTo(i + 5, bh)
        ctx.stroke()
      }
    } else if (fabricLabel === 'polyester' || fabricLabel === 'nylon') {
      // Surface lisse + micro-reflets
      ctx.globalAlpha = 0.12 + sheen * 0.2
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.ellipse(-bw * 0.15, -bh * 0.12, bw * 0.22, bh * 0.32, -0.35, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 0.04
      ctx.fillStyle = '#fff'
      for (let i = 0; i < 12; i++) {
        ctx.beginPath()
        ctx.arc(
          (Math.random() - 0.5) * bw * 0.8,
          (Math.random() - 0.5) * bh * 0.8,
          1 + Math.random() * 2,
          0,
          Math.PI * 2
        )
        ctx.fill()
      }
    } else if (fabricLabel === 'stretch') {
      ctx.globalAlpha = 0.05
      ctx.strokeStyle = shadeHex(col, 40)
      ctx.lineWidth = 1
      for (let i = -bh; i < bh; i += 4) {
        ctx.beginPath()
        ctx.moveTo(-bw, i)
        ctx.lineTo(bw, i)
        ctx.stroke()
      }
    } else {
      // Coton : trame fine horizontale
      ctx.globalAlpha = 0.045 + thickness * 0.04
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1
      const step = 3 + Math.round(thickness * 6)
      for (let i = -bh; i < bh; i += step) {
        ctx.beginPath()
        ctx.moveTo(-bw, i)
        ctx.lineTo(bw, i)
        ctx.stroke()
      }
    }
    ctx.restore()

    // Contour
    ctx.strokeStyle = `rgba(0,0,0,${0.14 + thickness * 0.15})`
    ctx.lineWidth = 1.1 + thickness * 1.8
    ctx.stroke()

    // Reflet sheen (polyester / nylon)
    if (sheen > 0.08) {
      ctx.fillStyle = `rgba(255,255,255,${sheen * 0.4})`
      ctx.beginPath()
      ctx.ellipse(-bw * 0.14, -bh * 0.1, bw * 0.2, bh * 0.3, -0.4, 0, Math.PI * 2)
      ctx.fill()
    }

    // Plis latéraux
    ctx.strokeStyle = `rgba(0,0,0,${0.05 + drape * 0.08})`
    ctx.lineWidth = 1
    for (let i = 0; i < 3; i++) {
      const px = R * (0.32 - i * 0.06)
      ctx.beginPath()
      ctx.moveTo(px, -bh * 0.02)
      ctx.quadraticCurveTo(px + wave(0.3, 5), bh * 0.18, px - 3, hemY - 8)
      ctx.stroke()
    }

    // Dos : logo
    if (isBack) {
      ctx.fillStyle = 'rgba(255,255,255,0.2)'
      ctx.font = `bold ${Math.round(bw * 0.065)}px system-ui`
      ctx.textAlign = 'center'
      ctx.fillText('ZAMBIA', 0, bh * 0.28)
    }

    // Badge grammage
    ctx.fillStyle = 'rgba(0,0,0,0.18)'
    ctx.font = `${Math.round(bw * 0.038)}px system-ui`
    ctx.textAlign = 'center'
    ctx.fillText(`${Math.round(grammage || 180)}g`, 0, hemY - 4)
  }

  // Animation canvas
  useEffect(() => {
    if (mode === 'three') return
    const loop = () => {
      if (autoRef.current) angleYRef.current = (angleYRef.current + 0.55) % 360
      paintCanvas()
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, color, material, style, grammage, size])

  // Three.js – forme tee-shirt réaliste + orbit libre
  useEffect(() => {
    let cancelled = false
    let frameId = 0

    const tryThree = async () => {
      const mount = mountRef.current
      if (!mount) {
        setMode('canvas')
        return
      }
      try {
        const THREE = await import('three')
        if (cancelled) return

        const w = Math.max(mount.clientWidth || 300, 200)
        const h = Math.max(mount.clientHeight || 360, 240)

        const scene = new THREE.Scene()
        scene.background = new THREE.Color(0xf2f2f2)
        const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100)
        camera.position.set(0, 0.15, 3.1)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
        renderer.setSize(w, h)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.outputColorSpace = THREE.SRGBColorSpace
        if (canvasRef.current) canvasRef.current.style.display = 'none'
        mount.appendChild(renderer.domElement)
        Object.assign(renderer.domElement.style, {
          display: 'block',
          width: '100%',
          height: '100%',
          cursor: 'grab',
          touchAction: 'none',
        })

        // Éclairage studio
        scene.add(new THREE.AmbientLight(0xffffff, 0.5))
        const key = new THREE.DirectionalLight(0xffffff, 1.15)
        key.position.set(2.5, 3.8, 3.2)
        scene.add(key)
        const fill = new THREE.DirectionalLight(0xffffff, 0.45)
        fill.position.set(-2.8, 1.2, -1.2)
        scene.add(fill)
        const rim = new THREE.DirectionalLight(0xffffff, 0.3)
        rim.position.set(0, 2, -3.5)
        scene.add(rim)
        const soft = new THREE.HemisphereLight(0xffffff, 0x888888, 0.25)
        scene.add(soft)

        // Sol ombre
        const ground = new THREE.Mesh(
          new THREE.CircleGeometry(1.2, 48),
          new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.09 })
        )
        ground.rotation.x = -Math.PI / 2
        ground.position.y = -1.2
        scene.add(ground)

        let mesh = buildRealisticTee(THREE, propsRef.current)
        scene.add(mesh)
        applyDesign(mesh, propsRef.current.designImage).catch(() => {})

        let rotY = 0.4
        let rotX = -0.12
        let isDown = false
        let prevX = 0
        let prevY = 0
        let auto = true

        const onDown = (e) => {
          isDown = true
          auto = false
          autoRef.current = false
          setSpinning(false)
          const p = e.touches ? e.touches[0] : e
          prevX = p.clientX
          prevY = p.clientY
          renderer.domElement.style.cursor = 'grabbing'
        }
        const onMove = (e) => {
          if (!isDown) return
          e.preventDefault?.()
          const p = e.touches ? e.touches[0] : e
          rotY += (p.clientX - prevX) * 0.012
          rotX += (p.clientY - prevY) * 0.01
          rotX = Math.max(-0.75, Math.min(0.55, rotX))
          prevX = p.clientX
          prevY = p.clientY
        }
        const onUp = () => {
          isDown = false
          renderer.domElement.style.cursor = 'grab'
        }

        const el = renderer.domElement
        el.addEventListener('mousedown', onDown)
        el.addEventListener('mousemove', onMove)
        el.addEventListener('mouseup', onUp)
        el.addEventListener('mouseleave', onUp)
        el.addEventListener('touchstart', onDown, { passive: true })
        el.addEventListener('touchmove', onMove, { passive: false })
        el.addEventListener('touchend', onUp)

        const animate = () => {
          frameId = requestAnimationFrame(animate)
          if (auto) rotY += 0.008
          if (mesh) {
            mesh.rotation.y = rotY
            mesh.rotation.x = rotX
            const t = performance.now() * 0.001
            const d = fabricParams(propsRef.current.material, propsRef.current.grammage).drape
            mesh.scale.setScalar(sizeScale(propsRef.current.size) / 1.1)
            mesh.scale.y *= 1 + Math.sin(t * 1.1) * 0.006 * d
          }
          renderer.render(scene, camera)
        }
        animate()

        const onResize = () => {
          const nw = mount.clientWidth
          const nh = mount.clientHeight
          if (nw < 20 || nh < 20) return
          camera.aspect = nw / nh
          camera.updateProjectionMatrix()
          renderer.setSize(nw, nh)
        }
        window.addEventListener('resize', onResize)

        threeApi.current = {
          setEnvironment: (key) => applyEnvironment(scene, key),
          setAuto: (v) => {
            auto = v
          },
          rebuild: () => {
            if (mesh) {
              scene.remove(mesh)
              mesh.traverse((o) => {
                if (o.geometry) o.geometry.dispose()
                if (o.material) {
                  if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose())
                  else o.material.dispose()
                }
              })
            }
            mesh = buildRealisticTee(THREE, propsRef.current)
            scene.add(mesh)
            applyDesign(mesh, propsRef.current.designImage).catch(() => {})
          },
          cleanup: () => {
            cancelAnimationFrame(frameId)
            window.removeEventListener('resize', onResize)
            el.removeEventListener('mousedown', onDown)
            el.removeEventListener('mousemove', onMove)
            el.removeEventListener('mouseup', onUp)
            el.removeEventListener('mouseleave', onUp)
            el.removeEventListener('touchstart', onDown)
            el.removeEventListener('touchmove', onMove)
            el.removeEventListener('touchend', onUp)
            renderer.dispose()
            try {
              if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
            } catch (_) {}
            if (canvasRef.current) canvasRef.current.style.display = 'block'
          },
        }

        if (!cancelled) setMode('three')
      } catch (err) {
        console.warn('Three.js fallback canvas:', err)
        if (!cancelled) setMode('canvas')
      }
    }

    tryThree()
    return () => {
      cancelled = true
      try {
        threeApi.current?.cleanup?.()
      } catch (_) {}
      threeApi.current = null
      cancelAnimationFrame(rafRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (mode === 'three') threeApi.current?.rebuild?.()
  }, [color, material, style, grammage, size, designImage, mode])

  useEffect(() => {
    if (mode === 'three') threeApi.current?.setEnvironment(environment)
  }, [environment, mode])

  useEffect(() => {
    autoRef.current = spinning
    threeApi.current?.setAuto?.(spinning)
  }, [spinning])

  // Canvas drag (yaw + pitch)
  const onPointerDown = (e) => {
    if (mode === 'three') return
    dragRef.current.active = true
    const p = e.touches ? e.touches[0] : e
    dragRef.current.x = p.clientX
    dragRef.current.y = p.clientY
    autoRef.current = false
    setSpinning(false)
  }
  const onPointerMove = (e) => {
    if (mode === 'three' || !dragRef.current.active) return
    const p = e.touches ? e.touches[0] : e
    angleYRef.current += (p.clientX - dragRef.current.x) * 0.55
    angleXRef.current = Math.max(-40, Math.min(25, angleXRef.current + (p.clientY - dragRef.current.y) * 0.35))
    dragRef.current.x = p.clientX
    dragRef.current.y = p.clientY
  }
  const onPointerUp = () => {
    dragRef.current.active = false
  }

  return (
    <div className="w-full">
      <div
        ref={mountRef}
        className="w-full rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 relative select-none"
        style={{ aspectRatio: '4 / 5', minHeight: 280, touchAction: 'none' }}
        onMouseDown={onPointerDown}
        onMouseMove={onPointerMove}
        onMouseUp={onPointerUp}
        onMouseLeave={onPointerUp}
        onTouchStart={onPointerDown}
        onTouchMove={onPointerMove}
        onTouchEnd={onPointerUp}
      >
        <canvas ref={canvasRef} className="block w-full h-full" style={{ width: '100%', height: '100%' }} />
        {mode === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-500 bg-gray-100/80 pointer-events-none">
            {L.loading}
          </div>
        )}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/50 text-white text-[10px] font-medium px-2 py-1 rounded-full pointer-events-none">
          <Move3D size={12} />
          {mode === 'three' ? '3D' : '2.5D'}
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 px-1">
        <p className="text-xs text-gray-500">{L.drag}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setSpinning((s) => !s)} className="p-2 rounded-full bg-white border shadow-sm">
            {spinning ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            type="button"
            onClick={() => {
              setSpinning(true)
              autoRef.current = true
              threeApi.current?.setAuto?.(true)
              angleYRef.current = 25
              angleXRef.current = -8
            }}
            className="p-2 rounded-full bg-white border shadow-sm"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
          <p className="text-gray-400">{L.g}</p>
          <p className="font-semibold">
            {fabric.grammage} g/m² · {qualityLabel()}
          </p>
        </div>
        <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
          <p className="text-gray-400">{L.m}</p>
          <p className="font-semibold capitalize">{fabric.fabricLabel}</p>
        </div>
        <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
          <p className="text-gray-400">{L.feel}</p>
          <p className="font-semibold text-[11px] leading-tight">{materialFeel()}</p>
        </div>
        <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
          <p className="text-gray-400">{L.q}</p>
          <p className="font-semibold flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full border border-gray-200 shrink-0" style={{ backgroundColor: color }} />
            <span className="truncate">{colorName}</span>
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Construction d'un tee-shirt 3D réaliste (corps + manches + col)
 * Forme inspirée des maquettes vectorielles front / côté / dos
 */
function buildRealisticTee(THREE, props) {
  const { colorHex, material, style, grammage } = props
  const fab = fabricParams(material, grammage)
  const color = new THREE.Color(normalizeHex(colorHex))
  const group = new THREE.Group()

  // Matériau tissu différencié
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: fab.roughness,
    metalness: fab.metalness,
    side: THREE.DoubleSide,
  })

  // Léger émissif pour le sheen polyester/nylon
  if (fab.sheen > 0.15) {
    mat.envMapIntensity = 0.6
  }

  const oversize = style === 'oversize'
  const s = oversize ? 1.18 : style === 'polo' ? 0.96 : 1.0
  const depth = 0.16 + fab.thickness * 0.55

  // ── Corps : forme tee-shirt (épaules larges, taille légèrement cintrée, ourlet) ──
  const bodyShape = new THREE.Shape()
  const hw = 0.48 * s // half width at chest
  const hwHem = 0.5 * s
  const hwWaist = 0.46 * s
  bodyShape.moveTo(-hw, 0.55)
  bodyShape.lineTo(-hw * 0.35, 0.55)
  // col gauche
  bodyShape.quadraticCurveTo(-0.12, 0.62, 0, 0.58)
  bodyShape.quadraticCurveTo(0.12, 0.62, hw * 0.35, 0.55)
  bodyShape.lineTo(hw, 0.55)
  // épaule → bas manche droite (sera attachée séparément)
  bodyShape.lineTo(hw * 0.92, 0.35)
  bodyShape.quadraticCurveTo(hwWaist, 0, hwHem, -0.6)
  bodyShape.lineTo(-hwHem, -0.6)
  bodyShape.quadraticCurveTo(-hwWaist, 0, -hw * 0.92, 0.35)
  bodyShape.closePath()

  // Extrude léger pour volume
  const extrudeSettings = {
    depth: depth * 2,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 3,
  }
  // Approche plus simple et robuste : cylindre déformé + manches
  const bodyGeo = new THREE.CylinderGeometry(0.5 * s, 0.52 * s, 1.2 * s, 48, 12, true)
  const pos = bodyGeo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    const x = pos.getX(i)
    const z = pos.getZ(i)
    // Aplatir (profil tee-shirt vu de côté)
    const flat = depth / 0.5
    pos.setZ(i, z * flat)

    // Épaules plus larges en haut
    if (y > 0.35) {
      const f = 1 + (y - 0.35) * 0.35
      pos.setX(i, x * f)
      pos.setZ(i, pos.getZ(i) * (0.9 + (y - 0.35) * 0.2))
    }
    // Légère taille
    if (y > -0.15 && y < 0.25) {
      const f = 0.96
      pos.setX(i, pos.getX(i) * f)
    }
    // Ourlet un peu évasé
    if (y < -0.35) {
      const f = 1 + (-0.35 - y) * 0.12
      pos.setX(i, pos.getX(i) * f)
      pos.setZ(i, pos.getZ(i) * f)
    }
    // Micro-plis
    const wrinkle = Math.sin(y * 14 + x * 3) * 0.006 * fab.drape
    pos.setX(i, pos.getX(i) + wrinkle)
  }
  pos.needsUpdate = true
  bodyGeo.computeVertexNormals()

  const body = new THREE.Mesh(bodyGeo, mat)
  body.position.y = -0.02
  group.add(body)

  // ── Manches courtes (forme réaliste) ──
  const sleeveLen = oversize ? 0.38 : 0.32
  const sleeveR = oversize ? 0.17 : 0.15
  const sleeveGeo = new THREE.CylinderGeometry(sleeveR * 0.9 * s, sleeveR * s, sleeveLen, 20, 6, true)
  const sp = sleeveGeo.attributes.position
  for (let i = 0; i < sp.count; i++) {
    // Aplatir un peu les manches
    sp.setZ(i, sp.getZ(i) * 0.75)
    // Ouverture manches
    const y = sp.getY(i)
    if (y < -sleeveLen * 0.3) {
      const f = 1 + (-sleeveLen * 0.3 - y) * 0.4
      sp.setX(i, sp.getX(i) * f)
      sp.setZ(i, sp.getZ(i) * f)
    }
  }
  sp.needsUpdate = true
  sleeveGeo.computeVertexNormals()

  const sleeveL = new THREE.Mesh(sleeveGeo, mat)
  sleeveL.position.set(-0.55 * s, 0.4 * s, 0)
  sleeveL.rotation.z = Math.PI / 2.55
  sleeveL.rotation.y = 0.12
  sleeveL.rotation.x = 0.08
  group.add(sleeveL)

  const sleeveRMesh = new THREE.Mesh(sleeveGeo.clone(), mat)
  sleeveRMesh.position.set(0.55 * s, 0.4 * s, 0)
  sleeveRMesh.rotation.z = -Math.PI / 2.55
  sleeveRMesh.rotation.y = -0.12
  sleeveRMesh.rotation.x = 0.08
  group.add(sleeveRMesh)

  // ── Col ──
  const neckMat = mat.clone()
  neckMat.color = color.clone().multiplyScalar(0.9)

  if (style === 'col_v') {
    const vGeo = new THREE.ConeGeometry(0.16 * s, 0.2, 8)
    const neck = new THREE.Mesh(vGeo, neckMat)
    neck.position.set(0, 0.52 * s, depth * 0.25)
    neck.rotation.z = Math.PI
    group.add(neck)
  } else if (style === 'polo') {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.17 * s, 0.032, 10, 20, Math.PI * 1.35),
      neckMat
    )
    collar.position.set(0, 0.56 * s, depth * 0.32)
    collar.rotation.x = Math.PI / 2.15
    group.add(collar)
  } else {
    // Col rond
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.155 * s, 0.038, 12, 24, Math.PI * 1.25),
      neckMat
    )
    collar.position.set(0, 0.56 * s, depth * 0.28)
    collar.rotation.x = Math.PI / 2
    group.add(collar)

    // Intérieur col (anneau sombre)
    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(0.13 * s, 0.02, 8, 16, Math.PI * 1.2),
      new THREE.MeshStandardMaterial({
        color: color.clone().multiplyScalar(0.7),
        roughness: 0.9,
        side: THREE.DoubleSide,
      })
    )
    inner.position.set(0, 0.555 * s, depth * 0.22)
    inner.rotation.x = Math.PI / 2
    group.add(inner)
  }

  // Ourlet bas (bande légère)
  const hem = new THREE.Mesh(
    new THREE.TorusGeometry(0.5 * s, 0.018 + fab.thickness * 0.04, 8, 32),
    neckMat
  )
  hem.position.set(0, -0.6 * s, 0)
  hem.rotation.x = Math.PI / 2
  hem.scale.set(1, depth / 0.5, 1)
  group.add(hem)

  group.rotation.x = -0.08
  return group
}
