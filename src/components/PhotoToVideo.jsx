import { useState, useRef, useEffect, useCallback } from 'react'
import { Film, Play, Pause, Download, Loader2, Sparkles } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'

/**
 * Photo → Vidéo animée brandée
 * Source : capture du simulateur OU couleur + silhouette générée
 * Animation multi-angles (face, zoom, dos simulé) + branding Zambia
 */
export default function PhotoToVideo({
  colorHex = '#111111',
  colorName = '',
  productName = 'Zambia Tee',
  designImage = null,
  getCapture = null, // () => HTMLCanvasElement | null depuis le simulateur
}) {
  const { lang } = useLang()
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [frames, setFrames] = useState([]) // dataURLs capturés
  const startTime = useRef(0)
  const sourceImg = useRef(null)

  const DURATION = 5000

  const L = lang === 'en'
    ? {
        title: 'Animated product video',
        subtitle: 'Generate a branded multi-angle presentation of your tee',
        generate: 'Generate video',
        play: 'Play',
        pause: 'Pause',
        download: 'Save frame',
        generating: 'Rendering…',
        tip: 'Uses your current color & design',
      }
    : {
        title: 'Vidéo animée du produit',
        subtitle: 'Générez une présentation brandée multi-angles de votre tee-shirt',
        generate: 'Générer la vidéo',
        play: 'Lecture',
        pause: 'Pause',
        download: 'Sauver la frame',
        generating: 'Rendu…',
        tip: 'Utilise la couleur et le design actuels',
      }

  // Dessine un tee-shirt réaliste sur un canvas offscreen
  const renderTeeFrame = (ctx, w, h, t, img) => {
    // t: 0→1
    ctx.clearRect(0, 0, w, h)

    // Fond studio
    const bg = ctx.createRadialGradient(w / 2, h * 0.4, 20, w / 2, h * 0.5, w * 0.7)
    bg.addColorStop(0, '#2a2a2a')
    bg.addColorStop(1, '#0a0a0a')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // Ken Burns + rotation légère simulée
    const phase = t
    const scale = 1.0 + Math.sin(phase * Math.PI) * 0.12
    const rot = (Math.sin(phase * Math.PI * 2) * 6 * Math.PI) / 180
    const panX = Math.sin(phase * Math.PI * 2) * 18
    const panY = Math.cos(phase * Math.PI) * 10

    ctx.save()
    ctx.translate(w / 2 + panX, h / 2 + panY - 10)
    ctx.rotate(rot)
    ctx.scale(scale, scale)

    if (img) {
      const iw = img.width
      const ih = img.height
      const fit = Math.min((w * 0.85) / iw, (h * 0.7) / ih)
      ctx.drawImage(img, (-iw * fit) / 2, (-ih * fit) / 2, iw * fit, ih * fit)
    } else {
      // Silhouette tee colorée
      drawTeeShape(ctx, colorHex, 0, 0, w * 0.55, h * 0.65)
    }

    ctx.restore()

    // Overlay bas brand
    const fade = t < 0.1 ? t / 0.1 : t > 0.88 ? (1 - t) / 0.12 : 1
    ctx.globalAlpha = Math.max(0, fade)

    ctx.fillStyle = 'rgba(0,0,0,0.65)'
    ctx.fillRect(0, h - 70, w, 70)

    ctx.fillStyle = '#00e676'
    ctx.font = 'bold 15px system-ui, sans-serif'
    ctx.fillText('ZAMBIA STORE', 20, h - 42)

    ctx.fillStyle = '#fff'
    ctx.font = '12px system-ui, sans-serif'
    const label = [productName, colorName].filter(Boolean).join(' · ')
    ctx.fillText(label.slice(0, 42), 20, h - 22)

    // Progress
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.fillRect(0, h - 3, w, 3)
    ctx.fillStyle = '#00e676'
    ctx.fillRect(0, h - 3, w * t, 3)

    // Badge angle
    const angleLabel =
      t < 0.33 ? (lang === 'en' ? 'FRONT' : 'FACE') : t < 0.66 ? 'ZOOM' : lang === 'en' ? 'DETAIL' : 'DÉTAIL'
    ctx.fillStyle = 'rgba(0,230,118,0.9)'
    ctx.beginPath()
    roundRectPath(ctx, w - 72, 16, 56, 22, 6)
    ctx.fill()
    ctx.fillStyle = '#000'
    ctx.font = 'bold 10px system-ui'
    ctx.textAlign = 'center'
    ctx.fillText(angleLabel, w - 44, 31)
    ctx.textAlign = 'left'
    ctx.globalAlpha = 1

    // Fade in/out
    if (t < 0.06) {
      ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.06})`
      ctx.fillRect(0, 0, w, h)
    }
    if (t > 0.92) {
      ctx.fillStyle = `rgba(0,0,0,${(t - 0.92) / 0.08})`
      ctx.fillRect(0, 0, w, h)
    }
  }

  function drawTeeShape(ctx, color, cx, cy, bw, bh) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.beginPath()
    const L = -bw / 2
    const R = bw / 2
    ctx.moveTo(L * 0.35, -bh * 0.42)
    ctx.quadraticCurveTo(L * 0.15, -bh * 0.52, 0, -bh * 0.45)
    ctx.quadraticCurveTo(R * 0.15, -bh * 0.52, R * 0.35, -bh * 0.42)
    ctx.lineTo(R * 0.95, -bh * 0.28)
    ctx.lineTo(R * 0.55, -bh * 0.12)
    ctx.lineTo(R * 0.5, bh * 0.48)
    ctx.lineTo(L * 0.5, bh * 0.48)
    ctx.lineTo(L * 0.55, -bh * 0.12)
    ctx.lineTo(L * 0.95, -bh * 0.28)
    ctx.closePath()
    const g = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2)
    g.addColorStop(0, shadeColor(color, 25))
    g.addColorStop(0.5, color)
    g.addColorStop(1, shadeColor(color, -30))
    ctx.fillStyle = g
    ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
  }

  function shadeColor(hex, amt) {
    const h = hex.replace('#', '')
    let r = parseInt(h.slice(0, 2), 16)
    let g = parseInt(h.slice(2, 4), 16)
    let b = parseInt(h.slice(4, 6), 16)
    r = Math.min(255, Math.max(0, r + amt))
    g = Math.min(255, Math.max(0, g + amt))
    b = Math.min(255, Math.max(0, b + amt))
    return `rgb(${r},${g},${b})`
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  const loadSource = useCallback(async () => {
    // 1) Capture simulateur si disponible
    if (getCapture) {
      const c = getCapture()
      if (c) {
        const img = new Image()
        img.src = c.toDataURL('image/png')
        await new Promise((res) => {
          img.onload = res
        })
        sourceImg.current = img
        return
      }
    }
    // 2) Design seul
    if (designImage) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.src = designImage
      try {
        await new Promise((res, rej) => {
          img.onload = res
          img.onerror = rej
        })
        sourceImg.current = img
        return
      } catch {
        /* fallback silhouette */
      }
    }
    sourceImg.current = null
  }, [getCapture, designImage])

  const run = async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    setPlaying(true)
    setReady(false)
    setProgress(0)
    await loadSource()

    const ctx = canvas.getContext('2d')
    const w = canvas.width
    const h = canvas.height
    startTime.current = performance.now()
    const captured = []

    const tick = (now) => {
      const elapsed = now - startTime.current
      const t = Math.min(1, elapsed / DURATION)
      setProgress(Math.round(t * 100))
      renderTeeFrame(ctx, w, h, t, sourceImg.current)

      // garder quelques frames pour "téléchargement"
      if (captured.length < 8 && Math.floor(t * 8) > captured.length - 1) {
        captured.push(canvas.toDataURL('image/png'))
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setPlaying(false)
        setReady(true)
        setFrames(captured)
        renderTeeFrame(ctx, w, h, 1, sourceImg.current)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  // Preview initiale
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    renderTeeFrame(ctx, canvas.width, canvas.height, 0.15, null)
  }, [colorHex, colorName, productName])

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.download = `zambia-video-${(productName || 'tee').replace(/\s+/g, '-').toLowerCase()}.png`
    a.href = canvas.toDataURL('image/png')
    a.click()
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
          <canvas ref={canvasRef} width={360} height={420} className="w-full block" />
        </div>

        <div className="p-4 flex gap-2">
          <button
            onClick={() => {
              if (playing) {
                if (rafRef.current) cancelAnimationFrame(rafRef.current)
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
          {ready && (
            <button
              onClick={handleDownload}
              className="px-4 border border-gray-200 rounded-xl flex items-center gap-1.5 text-sm font-medium"
              title={L.download}
            >
              <Download size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
