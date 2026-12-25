import { useState, useRef, useEffect, useCallback } from 'react'
import { Film, Play, Download, Loader2, Sparkles } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'
import { sizeScale } from '../data/tshirtSizes'
import { ENVIRONMENTS, backgroundImage } from '../data/environments'
import { useSprayVersion } from '../lib/spray'
import { useEnvironment } from '../lib/useEnvironment'
import { loadTshirtScene } from '../lib/tshirtScene'

// MP4 si le navigateur sait l'enregistrer, sinon WebM
const VIDEO_TYPES = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']

function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function normalizeHex(hex) {
  if (!hex) return '#111111'
  let h = String(hex).replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#111111'
  return `#${h}`
}

function shade(hex, amt) {
  const h = normalizeHex(hex).slice(1)
  let r = parseInt(h.slice(0, 2), 16)
  let g = parseInt(h.slice(2, 4), 16)
  let b = parseInt(h.slice(4, 6), 16)
  r = Math.min(255, Math.max(0, r + amt))
  g = Math.min(255, Math.max(0, g + amt))
  b = Math.min(255, Math.max(0, b + amt))
  return `rgb(${r},${g},${b})`
}

/**
 * Dessine un tee-shirt réaliste (face / côté / dos) avec la couleur choisie
 * angleDeg: 0 = face, 90 = côté, 180 = dos
 */
function drawTeeMultiAngle(ctx, colorHex, cx, cy, bw, bh, angleDeg = 0) {
  const color = normalizeHex(colorHex)
  const rad = (angleDeg * Math.PI) / 180
  const side = Math.sin(rad)
  const front = Math.cos(rad)
  const isBack = front < -0.25
  const isSide = Math.abs(side) > 0.7

  ctx.save()
  ctx.translate(cx, cy)

  // Perspective : compresser la largeur selon l'angle
  const widthScale = 0.4 + Math.abs(front) * 0.6
  ctx.scale(widthScale, 1)
  ctx.transform(1, 0, side * 0.22, 1, 0, 0)

  const L = -bw / 2
  const R = bw / 2
  const shoulderY = -bh * 0.38
  const hemY = bh * 0.48

  ctx.beginPath()
  // Épaule gauche → col rond
  ctx.moveTo(L * 0.3, shoulderY)
  ctx.quadraticCurveTo(L * 0.1, -bh * 0.52, 0, -bh * 0.44)
  ctx.quadraticCurveTo(R * 0.1, -bh * 0.52, R * 0.3, shoulderY)

  // Manche droite
  ctx.quadraticCurveTo(R * 0.72, -bh * 0.34, R * 0.98, -bh * 0.22)
  ctx.quadraticCurveTo(R * 1.02, -bh * 0.1, R * 0.55, -bh * 0.04)

  // Flanc droit
  const taper = isSide ? 0.36 : 0.48
  ctx.lineTo(R * taper, hemY)

  // Ourlet
  ctx.quadraticCurveTo(0, hemY + 6, L * taper, hemY)

  // Flanc gauche
  ctx.lineTo(L * 0.55, -bh * 0.04)

  // Manche gauche
  ctx.quadraticCurveTo(L * 1.02, -bh * 0.1, L * 0.98, -bh * 0.22)
  ctx.quadraticCurveTo(L * 0.72, -bh * 0.34, L * 0.3, shoulderY)
  ctx.closePath()

  // Remplissage avec la couleur sélectionnée
  const bodyCol = isBack ? shade(color, -22) : color
  const g = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2)
  g.addColorStop(0, shade(bodyCol, 22))
  g.addColorStop(0.4, bodyCol)
  g.addColorStop(1, shade(bodyCol, -30))
  ctx.fillStyle = g
  ctx.fill()

  // Texture légère
  ctx.save()
  ctx.clip()
  ctx.globalAlpha = 0.05
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1
  for (let i = -bh; i < bh; i += 4) {
    ctx.beginPath()
    ctx.moveTo(-bw, i)
    ctx.lineTo(bw, i)
    ctx.stroke()
  }
  ctx.restore()

  ctx.strokeStyle = 'rgba(0,0,0,0.2)'
  ctx.lineWidth = 1.4
  ctx.stroke()

  // Reflet
  ctx.fillStyle = 'rgba(255,255,255,0.14)'
  ctx.beginPath()
  ctx.ellipse(-bw * 0.12, -bh * 0.08, bw * 0.16, bh * 0.26, -0.3, 0, Math.PI * 2)
  ctx.fill()

  // Logo dos
  if (isBack) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    ctx.font = `bold ${Math.round(bw * 0.07)}px system-ui`
    ctx.textAlign = 'center'
    ctx.fillText('ZAMBIA', 0, bh * 0.22)
  }

  ctx.restore()
}

export default function PhotoToVideo({
  colorHex = '#111111',
  colorName = '',
  material = 'coton',
  size = 'M',
  style = 'col_rond',
  productName = 'Zambia Tee',
  designImage = null,
  getCapture = null,
}) {
  const { lang } = useLang()
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const designImgRef = useRef(null)
  const propsRef = useRef({ colorHex, colorName, productName, material, size })
  const sceneRef = useRef(null)
  const recorderRef = useRef(null)
  const [video, setVideo] = useState(null)
  const [has3d, setHas3d] = useState(false)
  const [decal, setDecal] = useState(null)
  const [shownStyle, setShownStyle] = useState(null)
  const [env] = useEnvironment()
  const paintVersion = useSprayVersion()
  const envRef = useRef(env)
  envRef.current = env
  const [bgLoaded, setBgLoaded] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  const W = 360
  const H = 420
  const DURATION = 4500

  propsRef.current = { colorHex, colorName, productName, material, size }

  // Même modèle que le viewer 3D ; dessin 2D seulement si le FBX est absent
  useEffect(() => {
    let alive = true
    loadTshirtScene(W, H)
      .then((render) => {
        if (!alive) return
        sceneRef.current = render
        setHas3d(true)
      })
      .catch((err) => console.warn('Vidéo : modèle 3D indisponible', err))
    return () => {
      alive = false
    }
  }, [])

  const L =
    lang === 'en'
      ? {
          title: 'Animated product video',
          subtitle: 'Branded multi-angle presentation of your tee',
          generate: 'Generate video',
          play: 'Replay',
                    generating: 'Rendering…',
          tip: 'Updates live with your selected color',
        }
      : {
          title: 'Vidéo animée du produit',
          subtitle: 'Présentation brandée multi-angles de votre tee-shirt',
          generate: 'Générer la vidéo',
          play: 'Rejouer',
                    generating: 'Rendu…',
          tip: 'Se met à jour avec la couleur choisie',
        }

  const renderFrame = useCallback(
    (ctx, t, props) => {
      const { colorHex: cHex, colorName: cName, productName: pName, material: mat, size: sz } = props || propsRef.current
      const color = normalizeHex(cHex)

      // Fond sombre studio
      const bg = ctx.createRadialGradient(W / 2, H * 0.38, 10, W / 2, H * 0.5, W * 0.85)
      bg.addColorStop(0, '#2a2a2a')
      bg.addColorStop(1, '#0a0a0a')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)

      // Décor choisi dans le viewer (le studio garde le fond sombre de la vidéo)
      const scenery = ENVIRONMENTS[envRef.current]
      if (scenery?.image) {
        const img = backgroundImage(scenery.image, () => setBgLoaded((n) => n + 1))
        if (img) ctx.drawImage(img, 0, 0, W, H)
      } else if (scenery && envRef.current !== 'studio') {
        ctx.fillStyle = scenery.background
        ctx.fillRect(0, 0, W, H)
      }
      sceneRef.current?.setEnvironment(envRef.current)

      // Animation multi-angles : 0° → 90° → 180° → 360°
      const angle = t * 360
      const scale = 1 + Math.sin(t * Math.PI) * 0.1
      const panX = Math.sin(t * Math.PI * 2) * 10
      const panY = Math.cos(t * Math.PI) * 6

      ctx.save()
      ctx.translate(W / 2 + panX, H / 2 + panY - 18)
      ctx.scale(scale, scale)

      if (sceneRef.current) {
        ctx.drawImage(sceneRef.current(angle, color, mat, sz), -W / 2, -H / 2, W, H)
      } else {
        drawTeeMultiAngle(ctx, color, 0, 0, W * 0.58 * (sizeScale(sz) / 1.1), H * 0.62 * (sizeScale(sz) / 1.1), angle)
      }

      // Overlay design optionnel (centré sur le torse)
      if (!sceneRef.current && designImgRef.current && designImgRef.current.width) {
        const img = designImgRef.current
        const fit = Math.min((W * 0.28) / img.width, (H * 0.22) / img.height)
        const frontFactor = Math.max(0, Math.cos((angle * Math.PI) / 180))
        if (frontFactor > 0.3) {
          ctx.globalAlpha = frontFactor * 0.9
          ctx.drawImage(
            img,
            (-img.width * fit) / 2,
            (-img.height * fit) / 2 - H * 0.06,
            img.width * fit,
            img.height * fit
          )
          ctx.globalAlpha = 1
        }
      }

      ctx.restore()

      // Bandeau bas brandé
      ctx.fillStyle = 'rgba(0,0,0,0.75)'
      ctx.fillRect(0, H - 72, W, 72)
      ctx.fillStyle = '#00e676'
      ctx.font = 'bold 15px system-ui,sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('ZAMBIA STORE', 16, H - 44)
      ctx.fillStyle = '#fff'
      ctx.font = '12px system-ui,sans-serif'
      ctx.fillText([pName, cName, sz].filter(Boolean).join(' · ').slice(0, 42), 16, H - 24)

      // Pastille couleur
      ctx.beginPath()
      ctx.arc(W - 28, H - 36, 10, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Barre de progression
      ctx.fillStyle = 'rgba(255,255,255,0.12)'
      ctx.fillRect(0, H - 3, W, 3)
      ctx.fillStyle = '#00e676'
      ctx.fillRect(0, H - 3, W * t, 3)

      // Label angle
      let angleLabel
      if (t < 0.2) angleLabel = lang === 'en' ? 'FRONT' : 'FACE'
      else if (t < 0.45) angleLabel = lang === 'en' ? 'SIDE' : 'CÔTÉ'
      else if (t < 0.7) angleLabel = lang === 'en' ? 'BACK' : 'DOS'
      else angleLabel = lang === 'en' ? '360°' : '360°'

      ctx.fillStyle = '#00e676'
      ctx.fillRect(W - 72, 14, 58, 22)
      ctx.fillStyle = '#000'
      ctx.font = 'bold 10px system-ui'
      ctx.textAlign = 'center'
      ctx.fillText(angleLabel, W - 43, 29)
      ctx.textAlign = 'left'
    },
    [lang]
  )

  useEffect(() => {
    sceneRef.current
      ?.setDesign(designImage)
      .then(() => setDecal(designImage))
      .catch((e) => console.warn('Design non chargé', e))
  }, [designImage, has3d])

  useEffect(() => {
    sceneRef.current
      ?.setStyle(style)
      .then(() => setShownStyle(style))
      .catch((e) => console.warn('Coupe non chargée', e))
  }, [style, has3d])

  const discardRecording = () => {
    const rec = recorderRef.current
    recorderRef.current = null
    if (rec && rec.state !== 'inactive') {
      rec.onstop = null
      rec.stop()
    }
    rec?.stream.getTracks().forEach((track) => track.stop())
  }

  const startRecording = (canvas) => {
    if (!window.MediaRecorder || !canvas.captureStream) return
    const mimeType = VIDEO_TYPES.find((t) => MediaRecorder.isTypeSupported(t))
    if (!mimeType) return
    const stream = canvas.captureStream(30)
    const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5_000_000 })
    const chunks = []
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    rec.onstop = () => {
      stream.getTracks().forEach((track) => track.stop())
      setVideo({
        blob: new Blob(chunks, { type: mimeType }),
        ext: mimeType.startsWith('video/mp4') ? 'mp4' : 'webm',
      })
    }
    recorderRef.current = rec
    rec.start()
  }

  // Quand la couleur / design change → rafraîchir
  useEffect(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    discardRecording()
    setVideo(null)
    setPlaying(false)
    setReady(false)
    setProgress(0)

    // Charger design optionnel
    designImgRef.current = null
    if (designImage) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        designImgRef.current = img
        const c = canvasRef.current
        if (c) {
          const ctx = c.getContext('2d')
          if (ctx) renderFrame(ctx, 0.12, { colorHex, colorName, productName, material, size })
        }
      }
      img.src = designImage
    }

    const c = canvasRef.current
    if (!c) return
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')
    if (ctx) renderFrame(ctx, 0.12, { colorHex, colorName, productName, material, size })
  }, [colorHex, colorName, productName, material, size, designImage, renderFrame, has3d, decal, shownStyle, env, bgLoaded, paintVersion])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      discardRecording()
    }
  }, [])

  const run = async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)

    discardRecording()
    setVideo(null)
    setPlaying(true)
    setReady(false)
    setProgress(0)

    // Optionnel : essayer capture simulateur seulement si elle contient de la couleur
    // Sinon on reste sur le dessin couleur (priorité)
    try {
      if (typeof getCapture === 'function') {
        const c = getCapture()
        // On n'utilise plus la capture comme source principale
        // pour éviter le tee noir figé
      }
    } catch (_) {}

    const ctx = canvas.getContext('2d')
    const start = performance.now()
    const snap = { ...propsRef.current }

    renderFrame(ctx, 0, snap)
    startRecording(canvas)

    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION)
      setProgress(Math.round(t * 100))
      renderFrame(ctx, t, snap)
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setPlaying(false)
        setReady(true)
        renderFrame(ctx, 1, snap)
        // Petite pause pour que la dernière image soit bien enregistrée
        setTimeout(() => {
          if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
        }, 200)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const fileName = `zambia-${(productName || 'tee').replace(/\s+/g, '-').toLowerCase()}`

  const downloadImage = () => {
    canvasRef.current?.toBlob((blob) => blob && saveBlob(blob, `${fileName}.png`), 'image/png')
  }

  return (
    <div className="px-4 mt-6 mb-2">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 pb-2">
          <p className="text-sm font-semibold flex items-center gap-2">
            <Film size={16} className="text-brand" />
            {L.title}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">{L.subtitle}</p>
          <p className="text-[10px] text-brand mt-1 flex items-center gap-1">
            <Sparkles size={10} /> {L.tip}
          </p>
        </div>

        <div className="mx-4 rounded-xl overflow-hidden bg-black">
          <canvas ref={canvasRef} width={W} height={H} className="w-full block" />
        </div>

        <div className="p-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (playing) {
                if (rafRef.current) cancelAnimationFrame(rafRef.current)
                discardRecording()
                setPlaying(false)
              } else {
                run()
              }
            }}
            className="flex-1 bg-black text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-sm"
          >
            {playing ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {L.generating} {progress}%
              </>
            ) : (
              <>
                <Play size={16} />
                {ready ? L.play : L.generate}
              </>
            )}
          </button>
        </div>

        <div className="px-4 pb-4 flex gap-2">
          <button
            type="button"
            disabled={!video}
            onClick={() => saveBlob(video.blob, `${fileName}.${video.ext}`)}
            className="flex-1 border border-gray-200 rounded-xl py-2.5 flex items-center justify-center gap-1.5 text-sm font-medium disabled:opacity-40"
          >
            <Download size={16} />
            {lang === 'en' ? 'Video' : 'Vidéo'}
          </button>
          <button
            type="button"
            disabled={playing}
            onClick={downloadImage}
            className="flex-1 border border-gray-200 rounded-xl py-2.5 flex items-center justify-center gap-1.5 text-sm font-medium disabled:opacity-40"
          >
            <Download size={16} />
            Image
          </button>
        </div>
      </div>
    </div>
  )
}
