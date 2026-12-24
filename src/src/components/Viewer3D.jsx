import { useState, useRef, useEffect } from 'react'
import { RotateCcw, Pause, Play } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'

/**
 * Vue 3D propre – tee-shirt CSS 3D avec faces, ombres et grammage
 */
export default function Viewer3D({
  colorHex = '#111111',
  colorName = 'Noir',
  material = 'coton',
  style = 'col_rond',
  grammage = 180,
}) {
  const { lang } = useLang()
  const [rotation, setRotation] = useState({ x: -12, y: 28 })
  const [autoRotate, setAutoRotate] = useState(true)
  const dragging = useRef(false)
  const last = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!autoRotate) return
    const id = setInterval(() => {
      setRotation((r) => ({ ...r, y: (r.y + 0.35) % 360 }))
    }, 28)
    return () => clearInterval(id)
  }, [autoRotate])

  const onPointerDown = (e) => {
    setAutoRotate(false)
    dragging.current = true
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    last.current = { x: clientX, y: clientY }
  }

  const onPointerMove = (e) => {
    if (!dragging.current) return
    e.preventDefault?.()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const dx = clientX - last.current.x
    const dy = clientY - last.current.y
    setRotation((r) => ({
      x: Math.max(-35, Math.min(25, r.x - dy * 0.35)),
      y: r.y + dx * 0.45,
    }))
    last.current = { x: clientX, y: clientY }
  }

  const onPointerUp = () => {
    dragging.current = false
  }

  const reset = () => {
    setRotation({ x: -12, y: 28 })
    setAutoRotate(true)
  }

  const isLight = (() => {
    const hex = colorHex.replace('#', '')
    const r = parseInt(hex.slice(0, 2), 16)
    const g = parseInt(hex.slice(2, 4), 16)
    const b = parseInt(hex.slice(4, 6), 16)
    return (r * 299 + g * 587 + b * 114) / 1000 > 160
  })()

  const shade = (amount) => {
    // assombrir / éclaircir
    const hex = colorHex.replace('#', '')
    let r = parseInt(hex.slice(0, 2), 16)
    let g = parseInt(hex.slice(2, 4), 16)
    let b = parseInt(hex.slice(4, 6), 16)
    r = Math.min(255, Math.max(0, Math.round(r + amount)))
    g = Math.min(255, Math.max(0, Math.round(g + amount)))
    b = Math.min(255, Math.max(0, Math.round(b + amount)))
    return `rgb(${r},${g},${b})`
  }

  const qualityLabel = () => {
    if (grammage >= 200) return lang === 'en' ? 'Heavy · Premium' : 'Épais · Premium'
    if (grammage >= 160) return lang === 'en' ? 'Standard · Comfort' : 'Standard · Confort'
    return lang === 'en' ? 'Light · Summer' : 'Léger · Été'
  }

  const L = lang === 'en'
    ? { title: '3D View', drag: 'Drag to rotate', g: 'Weight', m: 'Material', s: 'Style', q: 'Feel', play: 'Spin', pause: 'Stop' }
    : { title: 'Vue 3D', drag: 'Glissez pour tourner', g: 'Grammage', m: 'Matière', s: 'Style', q: 'Rendu', play: 'Rotation', pause: 'Stop' }

  const styleLabels = {
    col_rond: lang === 'en' ? 'Crew neck' : 'Col rond',
    col_v: lang === 'en' ? 'V-neck' : 'Col en V',
    oversize: 'Oversize',
    polo: 'Polo',
  }

  const neckIsV = style === 'col_v'
  const isOversize = style === 'oversize'

  return (
    <div className="w-full">
      {/* Scene */}
      <div
        className="relative w-full aspect-[4/5] max-w-sm mx-auto rounded-2xl overflow-hidden select-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, #f0f0f0 0%, #d8d8d8 55%, #c8c8c8 100%)',
          perspective: '900px',
          touchAction: 'none',
        }}
        onMouseDown={onPointerDown}
        onMouseMove={onPointerMove}
        onMouseUp={onPointerUp}
        onMouseLeave={onPointerUp}
        onTouchStart={onPointerDown}
        onTouchMove={onPointerMove}
        onTouchEnd={onPointerUp}
      >
        {/* Sol / ombre */}
        <div
          className="absolute left-1/2 bottom-[8%] -translate-x-1/2 w-[55%] h-[6%] rounded-[50%] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse, rgba(0,0,0,0.22) 0%, transparent 70%)',
            filter: 'blur(4px)',
          }}
        />

        {/* Objet 3D */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transition: dragging.current ? 'none' : 'transform 0.04s linear',
          }}
        >
          {/* Groupe tee-shirt */}
          <div
            style={{
              width: isOversize ? 168 : 148,
              height: isOversize ? 200 : 185,
              position: 'relative',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* FACE AVANT */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(160deg, ${shade(18)} 0%, ${colorHex} 40%, ${shade(-22)} 100%)`,
                clipPath: neckIsV
                  ? 'polygon(18% 10%, 32% 0%, 50% 8%, 68% 0%, 82% 10%, 98% 22%, 98% 100%, 2% 100%, 2% 22%)'
                  : 'polygon(18% 8%, 34% 0%, 66% 0%, 82% 8%, 98% 20%, 98% 100%, 2% 100%, 2% 20%)',
                boxShadow: 'inset 0 2px 12px rgba(255,255,255,0.12), inset 0 -8px 20px rgba(0,0,0,0.15)',
                backfaceVisibility: 'hidden',
                transform: 'translateZ(8px)',
                borderRadius: '2px 2px 8px 8px',
              }}
            >
              {/* Col intérieur */}
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: neckIsV ? '1%' : '0%',
                  transform: 'translateX(-50%)',
                  width: neckIsV ? 42 : 52,
                  height: neckIsV ? 32 : 20,
                  borderRadius: neckIsV ? '0 0 50% 50%' : '0 0 45% 45%',
                  background: shade(-35),
                  boxShadow: 'inset 0 4px 8px rgba(0,0,0,0.25)',
                }}
              />
              {/* Reflet tissu */}
              <div
                style={{
                  position: 'absolute',
                  top: '18%',
                  left: '12%',
                  width: '35%',
                  height: '50%',
                  background: 'linear-gradient(120deg, rgba(255,255,255,0.14), transparent 60%)',
                  borderRadius: '40%',
                  pointerEvents: 'none',
                }}
              />
              {/* Ligne poitrine */}
              <div
                style={{
                  position: 'absolute',
                  top: '22%',
                  left: '10%',
                  right: '10%',
                  height: 1,
                  background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)',
                }}
              />
            </div>

            {/* FACE ARRIÈRE */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(200deg, ${shade(-10)} 0%, ${shade(-28)} 100%)`,
                clipPath: 'polygon(18% 8%, 34% 0%, 66% 0%, 82% 8%, 98% 20%, 98% 100%, 2% 100%, 2% 20%)',
                boxShadow: 'inset 0 0 20px rgba(0,0,0,0.2)',
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg) translateZ(8px)',
                borderRadius: '2px 2px 8px 8px',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: '12%',
                  transform: 'translateX(-50%)',
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  color: isLight ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)',
                }}
              >
                ZAMBIA
              </div>
            </div>

            {/* MANCHE GAUCHE */}
            <div
              style={{
                position: 'absolute',
                width: isOversize ? 58 : 48,
                height: isOversize ? 62 : 52,
                left: isOversize ? -36 : -30,
                top: 18,
                background: `linear-gradient(135deg, ${shade(10)}, ${shade(-20)})`,
                borderRadius: '45% 12% 25% 35%',
                transform: 'rotateZ(-28deg) translateZ(2px)',
                boxShadow: 'inset 6px 0 14px rgba(0,0,0,0.18)',
              }}
            />
            {/* MANCHE DROITE */}
            <div
              style={{
                position: 'absolute',
                width: isOversize ? 58 : 48,
                height: isOversize ? 62 : 52,
                right: isOversize ? -36 : -30,
                top: 18,
                background: `linear-gradient(225deg, ${shade(10)}, ${shade(-20)})`,
                borderRadius: '12% 45% 35% 25%',
                transform: 'rotateZ(28deg) translateZ(2px)',
                boxShadow: 'inset -6px 0 14px rgba(0,0,0,0.18)',
              }}
            />
          </div>
        </div>

        {/* Hint */}
        <p className="absolute bottom-3 left-0 right-0 text-center text-[10px] text-gray-500 pointer-events-none">
          {L.drag}
        </p>
      </div>

      {/* Contrôles */}
      <div className="flex items-center justify-center gap-2 mt-3">
        <button
          onClick={() => setAutoRotate((a) => !a)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border text-xs font-medium shadow-sm"
        >
          {autoRotate ? <Pause size={14} /> : <Play size={14} />}
          {autoRotate ? L.pause : L.play}
        </button>
        <button
          onClick={reset}
          className="p-2 rounded-full bg-white border shadow-sm"
          title="Reset"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Specs card */}
      <div className="mt-4 bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <span
            className="w-4 h-4 rounded-full border border-gray-200 shadow-inner"
            style={{ backgroundColor: colorHex }}
          />
          <span className="text-sm font-semibold">{colorName}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-50 rounded-xl p-2.5">
            <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">{L.g}</p>
            <p className="font-bold">{grammage} <span className="text-xs font-normal text-gray-500">g/m²</span></p>
          </div>
          <div className="bg-gray-50 rounded-xl p-2.5">
            <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">{L.q}</p>
            <p className="font-bold text-sm">{qualityLabel()}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-2.5">
            <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">{L.m}</p>
            <p className="font-semibold capitalize">{material}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-2.5">
            <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">{L.s}</p>
            <p className="font-semibold">{styleLabels[style] || style}</p>
          </div>
        </div>
        {/* Barre grammage */}
        <div className="mt-3">
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(8, ((grammage - 120) / 120) * 100))}%`,
                background: 'linear-gradient(90deg, #00e676, #00c853)',
              }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-gray-400 mt-1">
            <span>120</span>
            <span>180</span>
            <span>240 g/m²</span>
          </div>
        </div>
      </div>
    </div>
  )
}
