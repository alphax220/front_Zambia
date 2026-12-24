import { useState, useRef, useEffect, useCallback } from 'react'
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'

/**
 * Simulateur 2D – Tee-shirt réaliste dessiné + design posé dessus
 * Mobile-first, inspiré expérience Maison du Foot
 */
export default function ProductSimulator({
  mockupFront,
  mockupBack,
  selectedDesign,
  colorHex = '#111111',
  colorName = '',
  onCanvasReady,
}) {
  const { t } = useLang()

  const [view, setView] = useState('front') // front | back
  const [transform, setTransform] = useState({
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
  })

  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const isDragging = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })
  const designCache = useRef(null)

  const currentMockup = view === 'front' ? mockupFront : mockupBack

  const printArea = currentMockup?.print_area || {
    x: 28,
    y: 32,
    width: 44,
    height: 40,
  }

  useEffect(() => {
    setTransform({ x: 0, y: 0, scale: 1, rotation: 0 })
  }, [selectedDesign?.id, view])

  // Précharger le design
  useEffect(() => {
    designCache.current = null
    if (!selectedDesign?.image_path) return
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      designCache.current = img
      draw()
    }
    img.onerror = () => {
      designCache.current = null
    }
    img.src = selectedDesign.image_path
  }, [selectedDesign?.id, selectedDesign?.image_path])

  /**
   * Dessine une silhouette de tee-shirt réaliste (face ou dos)
   */
  const drawTshirt = (ctx, w, h, color, isBack) => {
    const cx = w / 2
    // Proportions
    const bodyTop = h * 0.18
    const bodyBottom = h * 0.92
    const bodyLeft = w * 0.22
    const bodyRight = w * 0.78
    const neckW = w * 0.16
    const neckY = h * 0.12
    const shoulderY = h * 0.2
    const sleeveDrop = h * 0.38

    // Ombre portée sous le tee
    ctx.save()
    ctx.fillStyle = 'rgba(0,0,0,0.08)'
    ctx.beginPath()
    ctx.ellipse(cx, h * 0.94, w * 0.28, h * 0.03, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // --- Corps principal ---
    ctx.save()
    ctx.beginPath()
    // Épaule gauche → col gauche
    ctx.moveTo(bodyLeft - w * 0.02, shoulderY)
    // Col (encolure)
    if (isBack) {
      // Dos : encolure plus haute / droite
      ctx.quadraticCurveTo(cx - neckW * 0.7, neckY + h * 0.02, cx - neckW * 0.45, neckY)
      ctx.lineTo(cx + neckW * 0.45, neckY)
      ctx.quadraticCurveTo(cx + neckW * 0.7, neckY + h * 0.02, bodyRight + w * 0.02, shoulderY)
    } else {
      // Face : encolure ronde
      ctx.quadraticCurveTo(cx - neckW * 0.55, neckY - h * 0.01, cx - neckW * 0.35, neckY + h * 0.02)
      ctx.quadraticCurveTo(cx, neckY + h * 0.08, cx + neckW * 0.35, neckY + h * 0.02)
      ctx.quadraticCurveTo(cx + neckW * 0.55, neckY - h * 0.01, bodyRight + w * 0.02, shoulderY)
    }
    // Épaule droite → manche droite
    ctx.lineTo(bodyRight + w * 0.18, shoulderY + h * 0.04)
    ctx.quadraticCurveTo(bodyRight + w * 0.22, shoulderY + h * 0.12, bodyRight + w * 0.16, sleeveDrop)
    ctx.lineTo(bodyRight, sleeveDrop - h * 0.02)
    // Côté droit jusqu'au bas
    ctx.lineTo(bodyRight + w * 0.02, bodyBottom)
    // Bas (ourlet légèrement courbe)
    ctx.quadraticCurveTo(cx, bodyBottom + h * 0.015, bodyLeft - w * 0.02, bodyBottom)
    // Côté gauche
    ctx.lineTo(bodyLeft, sleeveDrop - h * 0.02)
    // Manche gauche
    ctx.lineTo(bodyLeft - w * 0.16, sleeveDrop)
    ctx.quadraticCurveTo(bodyLeft - w * 0.22, shoulderY + h * 0.12, bodyLeft - w * 0.18, shoulderY + h * 0.04)
    ctx.closePath()

    // Remplissage couleur
    ctx.fillStyle = color
    ctx.fill()

    // Texture tissu légère (lignes)
    ctx.save()
    ctx.clip()
    ctx.globalAlpha = 0.04
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1
    for (let i = 0; i < h; i += 4) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(w, i)
      ctx.stroke()
    }
    ctx.restore()

    // Contour subtil
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // Plis / ombres internes
    ctx.globalAlpha = 0.12
    ctx.fillStyle = '#000'
    // Ombre sous encolure
    ctx.beginPath()
    ctx.ellipse(cx, neckY + h * 0.06, neckW * 0.55, h * 0.02, 0, 0, Math.PI * 2)
    ctx.fill()
    // Ombre côtés
    ctx.globalAlpha = 0.08
    ctx.fillRect(bodyLeft, shoulderY, w * 0.04, bodyBottom - shoulderY)
    ctx.fillRect(bodyRight - w * 0.04, shoulderY, w * 0.04, bodyBottom - shoulderY)
    ctx.globalAlpha = 1

    // Couture épaules
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(bodyLeft + w * 0.02, shoulderY + 2)
    ctx.lineTo(bodyRight - w * 0.02, shoulderY + 2)
    ctx.stroke()

    // Ourlet bas
    ctx.beginPath()
    ctx.moveTo(bodyLeft, bodyBottom - 4)
    ctx.quadraticCurveTo(cx, bodyBottom - 2, bodyRight, bodyBottom - 4)
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'
    ctx.stroke()

    ctx.restore()

    // Label "ZAMBIA" discret au bas (intérieur dos / face)
    if (isBack) {
      ctx.save()
      ctx.fillStyle = 'rgba(255,255,255,0.15)'
      ctx.font = `bold ${Math.round(w * 0.028)}px system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.fillText('ZAMBIA', cx, bodyBottom - h * 0.06)
      ctx.restore()
    }
  }

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const { width, height } = canvas

    // Fond
    ctx.clearRect(0, 0, width, height)
    const bg = ctx.createLinearGradient(0, 0, 0, height)
    bg.addColorStop(0, '#f5f5f5')
    bg.addColorStop(1, '#e8e8e8')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)

    const color = colorHex || '#111111'
    const isBack = view === 'back'

    // Si une image mockup externe est fournie et charge, on peut l'utiliser
    // Sinon silhouette dessinée (toujours fiable)
    const useExternal = currentMockup?.base_image && !currentMockup.base_image.includes('placehold')

    if (useExternal) {
      const baseImg = new Image()
      baseImg.crossOrigin = 'anonymous'
      baseImg.src = currentMockup.base_image
      baseImg.onload = () => {
        ctx.drawImage(baseImg, 0, 0, width, height)
        drawDesign(ctx, width, height)
      }
      baseImg.onerror = () => {
        drawTshirt(ctx, width, height, color, isBack)
        drawDesign(ctx, width, height)
      }
    } else {
      drawTshirt(ctx, width, height, color, isBack)
      drawDesign(ctx, width, height)
    }

    function drawDesign(ctx, width, height) {
      const img = designCache.current
      if (!img) {
        // Zone d'impression en pointillés si pas de design
        const areaX = (printArea.x / 100) * width
        const areaY = (printArea.y / 100) * height
        const areaW = (printArea.width / 100) * width
        const areaH = (printArea.height / 100) * height
        ctx.save()
        ctx.strokeStyle = 'rgba(0,0,0,0.12)'
        ctx.setLineDash([6, 4])
        ctx.lineWidth = 1.5
        ctx.strokeRect(areaX, areaY, areaW, areaH)
        ctx.setLineDash([])
        ctx.fillStyle = 'rgba(0,0,0,0.25)'
        ctx.font = `${Math.round(width * 0.032)}px system-ui, sans-serif`
        ctx.textAlign = 'center'
        ctx.fillText(
          view === 'front' ? (t('front') || 'Face') : (t('back') || 'Dos'),
          areaX + areaW / 2,
          areaY + areaH / 2
        )
        ctx.restore()
        return
      }

      const areaX = (printArea.x / 100) * width
      const areaY = (printArea.y / 100) * height
      const areaW = (printArea.width / 100) * width
      const areaH = (printArea.height / 100) * height
      const centerX = areaX + areaW / 2
      const centerY = areaY + areaH / 2

      ctx.save()
      ctx.translate(centerX + transform.x, centerY + transform.y)
      ctx.rotate((transform.rotation * Math.PI) / 180)
      ctx.scale(transform.scale, transform.scale)

      const designRatio = img.width / img.height
      let drawW = areaW * 0.85
      let drawH = drawW / designRatio
      if (drawH > areaH * 0.85) {
        drawH = areaH * 0.85
        drawW = drawH * designRatio
      }

      // Légère ombre sous le print
      ctx.shadowColor = 'rgba(0,0,0,0.2)'
      ctx.shadowBlur = 8
      ctx.shadowOffsetY = 2
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH)
      ctx.restore()
    }
  }, [currentMockup, selectedDesign, transform, printArea, colorHex, view, t])

  useEffect(() => {
    draw()
  }, [draw])

  useEffect(() => {
    if (onCanvasReady && canvasRef.current) {
      onCanvasReady(canvasRef.current)
    }
  }, [onCanvasReady, view, colorHex, selectedDesign?.id])

  useEffect(() => {
    const resize = () => {
      const container = containerRef.current
      const canvas = canvasRef.current
      if (!container || !canvas) return
      const size = Math.min(container.clientWidth, 480)
      canvas.width = size
      canvas.height = size
      draw()
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [draw])

  const handlePointerDown = (e) => {
    isDragging.current = true
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    lastPos.current = { x: clientX, y: clientY }
  }

  const handlePointerMove = (e) => {
    if (!isDragging.current) return
    e.preventDefault()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const dx = clientX - lastPos.current.x
    const dy = clientY - lastPos.current.y
    setTransform((prev) => ({
      ...prev,
      x: prev.x + dx,
      y: prev.y + dy,
    }))
    lastPos.current = { x: clientX, y: clientY }
  }

  const handlePointerUp = () => {
    isDragging.current = false
  }

  const zoom = (delta) => {
    setTransform((prev) => ({
      ...prev,
      scale: Math.min(2.5, Math.max(0.4, prev.scale + delta)),
    }))
  }

  const rotate = (deg) => {
    setTransform((prev) => ({
      ...prev,
      rotation: (prev.rotation + deg) % 360,
    }))
  }

  const reset = () => {
    setTransform({ x: 0, y: 0, scale: 1, rotation: 0 })
  }

  return (
    <div className="w-full">
      {/* Sélecteur Face / Dos */}
      <div className="flex gap-2 mb-3 px-1">
        <button
          onClick={() => setView('front')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${
            view === 'front' ? 'bg-black text-white' : 'bg-white text-gray-700 border'
          }`}
        >
          {t('front')}
        </button>
        <button
          onClick={() => setView('back')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${
            view === 'back' ? 'bg-black text-white' : 'bg-white text-gray-700 border'
          }`}
        >
          {t('back')}
        </button>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        className="simulator-canvas mx-auto max-w-md"
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Nom de la couleur */}
      {colorName && (
        <p className="text-center text-xs text-gray-500 mt-2">
          <span
            className="inline-block w-3 h-3 rounded-full align-middle mr-1.5 border border-gray-200"
            style={{ backgroundColor: colorHex }}
          />
          {colorName}
        </p>
      )}

      {/* Contrôles */}
      <div className="flex items-center justify-center gap-3 mt-3">
        <button
          onClick={() => zoom(-0.15)}
          className="p-2.5 rounded-full bg-white border shadow-sm active:scale-95"
          title="Zoom −"
        >
          <ZoomOut size={20} />
        </button>
        <button
          onClick={() => zoom(0.15)}
          className="p-2.5 rounded-full bg-white border shadow-sm active:scale-95"
          title="Zoom +"
        >
          <ZoomIn size={20} />
        </button>
        <button
          onClick={() => rotate(15)}
          className="p-2.5 rounded-full bg-white border shadow-sm active:scale-95"
          title="Rotation"
        >
          <RotateCcw size={20} />
        </button>
        <button
          onClick={reset}
          className="p-2.5 rounded-full bg-white border shadow-sm active:scale-95 text-sm font-medium px-4"
        >
          Reset
        </button>
      </div>

      <p className="text-center text-xs text-gray-500 mt-2">
        {selectedDesign
          ? (t('front') === 'Face' ? 'Glisse le design pour le positionner' : 'Drag the design to position it')
          : (t('front') === 'Face' ? 'Choisis un design ci-dessous' : 'Pick a design below')}
      </p>
    </div>
  )
}
