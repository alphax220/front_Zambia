import { useState, useRef, useEffect } from 'react'
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'

function normalizeHex(hex) {
  if (!hex) return '#111111'
  let h = String(hex).replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#111111'
  return `#${h}`
}

function lighten(hex, amt) {
  const h = normalizeHex(hex).slice(1)
  let r = parseInt(h.slice(0, 2), 16)
  let g = parseInt(h.slice(2, 4), 16)
  let b = parseInt(h.slice(4, 6), 16)
  return `rgb(${Math.min(255, Math.max(0, r + amt))},${Math.min(255, Math.max(0, g + amt))},${Math.min(255, Math.max(0, b + amt))})`
}

export default function ProductSimulator({
  selectedDesign,
  colorHex = '#111111',
  colorName = '',
  onCanvasReady,
}) {
  const { t } = useLang()
  const [view, setView] = useState('front')
  const [scale, setScale] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const designImg = useRef(null)
  const dragging = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })
  const onReadyRef = useRef(onCanvasReady)
  onReadyRef.current = onCanvasReady

  // Refs miroir pour paint toujours à jour
  const stateRef = useRef({ view, scale, rotation, offset, colorHex, selectedDesign })
  stateRef.current = { view, scale, rotation, offset, colorHex, selectedDesign }

  const paint = () => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const size = Math.max(260, Math.min(container.clientWidth || 320, 520))
    canvas.width = size
    canvas.height = size

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const W = size
    const H = size
    const { view: v, scale: sc, rotation: rot, offset: off, colorHex: hex } = stateRef.current
    const color = normalizeHex(hex)

    // Fond
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#f8f8f8')
    bg.addColorStop(1, '#e4e4e4')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Transformation globale du tee
    ctx.save()
    ctx.translate(W / 2 + off.x, H / 2 + off.y)
    ctx.rotate((rot * Math.PI) / 180)
    ctx.scale(sc, sc)
    ctx.translate(-W / 2, -H / 2)

    drawTshirt(ctx, W, H, color, v === 'back')
    drawDesign(ctx, W, H)

    ctx.restore()

    if (onReadyRef.current) onReadyRef.current(canvas)
  }

  const drawTshirt = (ctx, W, H, color, isBack) => {
    const cx = W / 2
    const bodyBottom = H * 0.9
    const bodyL = W * 0.22
    const bodyR = W * 0.78
    const neckW = W * 0.15
    const neckY = H * 0.11
    const shoulderY = H * 0.18
    const sleeveY = H * 0.36

    ctx.fillStyle = 'rgba(0,0,0,0.1)'
    ctx.beginPath()
    ctx.ellipse(cx, H * 0.93, W * 0.28, H * 0.03, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.moveTo(bodyL - W * 0.02, shoulderY)
    if (isBack) {
      ctx.quadraticCurveTo(cx - neckW * 0.7, neckY + H * 0.015, cx - neckW * 0.42, neckY)
      ctx.lineTo(cx + neckW * 0.42, neckY)
      ctx.quadraticCurveTo(cx + neckW * 0.7, neckY + H * 0.015, bodyR + W * 0.02, shoulderY)
    } else {
      ctx.quadraticCurveTo(cx - neckW * 0.5, neckY, cx - neckW * 0.32, neckY + H * 0.02)
      ctx.quadraticCurveTo(cx, neckY + H * 0.075, cx + neckW * 0.32, neckY + H * 0.02)
      ctx.quadraticCurveTo(cx + neckW * 0.5, neckY, bodyR + W * 0.02, shoulderY)
    }
    ctx.lineTo(bodyR + W * 0.2, shoulderY + H * 0.03)
    ctx.quadraticCurveTo(bodyR + W * 0.24, shoulderY + H * 0.12, bodyR + W * 0.17, sleeveY)
    ctx.lineTo(bodyR + W * 0.01, sleeveY - H * 0.02)
    ctx.lineTo(bodyR + W * 0.02, bodyBottom)
    ctx.quadraticCurveTo(cx, bodyBottom + H * 0.01, bodyL - W * 0.02, bodyBottom)
    ctx.lineTo(bodyL - W * 0.01, sleeveY - H * 0.02)
    ctx.lineTo(bodyL - W * 0.17, sleeveY)
    ctx.quadraticCurveTo(bodyL - W * 0.24, shoulderY + H * 0.12, bodyL - W * 0.2, shoulderY + H * 0.03)
    ctx.closePath()

    const grad = ctx.createLinearGradient(bodyL, H * 0.16, bodyR, bodyBottom)
    grad.addColorStop(0, lighten(color, 18))
    grad.addColorStop(0.45, color)
    grad.addColorStop(1, lighten(color, -22))
    ctx.fillStyle = grad
    ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    if (isBack) {
      ctx.fillStyle = 'rgba(255,255,255,0.2)'
      ctx.font = `bold ${Math.round(W * 0.03)}px system-ui,sans-serif`
      ctx.textAlign = 'center'
      ctx.fillText('ZAMBIA', cx, bodyBottom - H * 0.05)
    }
  }

  const drawDesign = (ctx, W, H) => {
    const ax = W * 0.28
    const ay = H * 0.3
    const aw = W * 0.44
    const ah = H * 0.38
    const pcx = ax + aw / 2
    const pcy = ay + ah / 2
    const img = designImg.current

    if (img && img.complete && img.naturalWidth > 0) {
      const ratio = img.naturalWidth / img.naturalHeight
      let dw = aw * 0.85
      let dh = dw / ratio
      if (dh > ah * 0.85) {
        dh = ah * 0.85
        dw = dh * ratio
      }
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,0.25)'
      ctx.shadowBlur = 8
      ctx.drawImage(img, pcx - dw / 2, pcy - dh / 2, dw, dh)
      ctx.restore()
    } else {
      ctx.save()
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'
      ctx.setLineDash([6, 4])
      ctx.lineWidth = 1.5
      ctx.strokeRect(ax, ay, aw, ah)
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(0,0,0,0.3)'
      ctx.font = `${Math.round(W * 0.035)}px system-ui,sans-serif`
      ctx.textAlign = 'center'
      ctx.fillText(stateRef.current.view === 'front' ? (t('front') || 'Face') : (t('back') || 'Dos'), pcx, pcy)
      ctx.restore()
    }
  }

  useEffect(() => {
    paint()
    const ro = new ResizeObserver(() => paint())
    if (containerRef.current) ro.observe(containerRef.current)
    window.addEventListener('resize', paint)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', paint)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    paint()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, scale, rotation, offset, colorHex, selectedDesign])

  useEffect(() => {
    designImg.current = null
    const src = selectedDesign?.image_path || selectedDesign?.thumbnail_path
    if (!src) {
      paint()
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      designImg.current = img
      paint()
    }
    img.onerror = () => {
      designImg.current = null
      paint()
    }
    img.src = src
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDesign?.id, selectedDesign?.image_path])

  useEffect(() => {
    setScale(1)
    setRotation(0)
    setOffset({ x: 0, y: 0 })
  }, [selectedDesign?.id, view])

  const onDown = (e) => {
    dragging.current = true
    const p = e.touches ? e.touches[0] : e
    lastPos.current = { x: p.clientX, y: p.clientY }
  }
  const onMove = (e) => {
    if (!dragging.current) return
    e.preventDefault?.()
    const p = e.touches ? e.touches[0] : e
    const dx = p.clientX - lastPos.current.x
    const dy = p.clientY - lastPos.current.y
    lastPos.current = { x: p.clientX, y: p.clientY }
    setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }))
  }
  const onUp = () => {
    dragging.current = false
  }

  const zoomIn = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setScale((s) => Math.min(2.5, Math.round((s + 0.15) * 100) / 100))
  }
  const zoomOut = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setScale((s) => Math.max(0.4, Math.round((s - 0.15) * 100) / 100))
  }
  const rotate = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setRotation((r) => (r + 15) % 360)
  }
  const reset = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setScale(1)
    setRotation(0)
    setOffset({ x: 0, y: 0 })
  }

  return (
    <div className="w-full relative z-10">
      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => setView('front')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold ${
            view === 'front' ? 'bg-black text-white' : 'bg-white text-gray-700 border border-gray-200'
          }`}
        >
          {t('front') || 'Face'}
        </button>
        <button
          type="button"
          onClick={() => setView('back')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold ${
            view === 'back' ? 'bg-black text-white' : 'bg-white text-gray-700 border border-gray-200'
          }`}
        >
          {t('back') || 'Dos'}
        </button>
      </div>

      <div
        ref={containerRef}
        className="relative w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-gray-200 select-none"
        style={{ aspectRatio: '1 / 1', touchAction: 'none', background: '#eee' }}
        onMouseDown={onDown}
        onMouseMove={onMove}
        onMouseUp={onUp}
        onMouseLeave={onUp}
        onTouchStart={onDown}
        onTouchMove={onMove}
        onTouchEnd={onUp}
      >
        <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" style={{ width: '100%', height: '100%' }} />
      </div>

      {colorName ? (
        <p className="text-center text-xs text-gray-500 mt-2">
          <span
            className="inline-block w-3 h-3 rounded-full align-middle mr-1.5 border border-gray-200"
            style={{ backgroundColor: colorHex }}
          />
          {colorName}
          <span className="ml-2 text-gray-400">· {Math.round(scale * 100)}%</span>
        </p>
      ) : null}

      {/* Contrôles — z-index élevé pour rester cliquables */}
      <div className="relative z-20 flex items-center justify-center gap-3 mt-3 pointer-events-auto">
        <button
          type="button"
          onClick={zoomOut}
          className="w-11 h-11 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center active:scale-95 hover:bg-gray-50"
          aria-label="Zoom out"
        >
          <ZoomOut size={20} />
        </button>
        <button
          type="button"
          onClick={zoomIn}
          className="w-11 h-11 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center active:scale-95 hover:bg-gray-50"
          aria-label="Zoom in"
        >
          <ZoomIn size={20} />
        </button>
        <button
          type="button"
          onClick={rotate}
          className="w-11 h-11 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center active:scale-95 hover:bg-gray-50"
          aria-label="Rotate"
        >
          <RotateCcw size={20} />
        </button>
        <button
          type="button"
          onClick={reset}
          className="h-11 px-4 rounded-full bg-white border border-gray-200 shadow-sm text-sm font-medium active:scale-95 hover:bg-gray-50"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
