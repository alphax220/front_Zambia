import { undo, redo, clearPaint, STAMPS } from '../lib/spray'

const TOOLS = { spray: 'Bombe', air: 'Aérographe', marker: 'Marqueur', eraser: 'Gomme', star: 'Étoile', heart: 'Cœur', text: 'Texte', image: 'Mon image' }
const COLORS = ['#111111', '#ffffff', '#e11d48', '#f97316', '#facc15', '#22c55e', '#2563eb', '#9333ea']
const FONTS = { Impact: 'Impact, sans-serif', Graffiti: '"Comic Sans MS", cursive', Classique: 'Georgia, serif' }
const btn = 'px-3 py-1.5 rounded-full text-xs font-semibold border'
const on = (v) => `${btn} ${v ? 'bg-black text-white border-black' : 'bg-white text-gray-700'}`

function Slider({ label, ...props }) {
  return (
    <label className="flex items-center gap-2">
      <span className="w-16">{label}</span>
      <input type="range" className="flex-1" {...props} />
    </label>
  )
}

export default function SprayControls({ brush, setBrush, active, setActive }) {
  const set = (patch) => setBrush((b) => ({ ...b, ...patch }))
  const loadImage = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const img = new Image()
    img.onload = () => {
      set({ image: img })
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(file)
  }
  if (!active)
    return (
      <button type="button" onClick={() => setActive(true)} className={`${on(false)} mt-3`}>
        Activer le spray
      </button>
    )
  return (
    <div className="mt-3 space-y-2 text-xs">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setActive(false)} className={on(true)}>Tourner le modèle</button>
        <button type="button" onClick={undo} className={on(false)}>Annuler</button>
        <button type="button" onClick={redo} className={on(false)}>Rétablir</button>
        <button type="button" onClick={clearPaint} className={on(false)}>Tout effacer</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(TOOLS).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={brush.tool === key} onClick={() => set({ tool: key })} className={on(brush.tool === key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {COLORS.map((c) => (
          <button key={c} type="button" aria-label={`Couleur ${c}`} onClick={() => set({ color: c })} className={`w-7 h-7 rounded-full border border-gray-300 ${brush.color === c ? 'ring-2 ring-offset-1 ring-black' : ''}`} style={{ backgroundColor: c }} />
        ))}
        <input type="color" aria-label="Couleur personnalisée" value={brush.color} onChange={(e) => set({ color: e.target.value })} className="w-9 h-9" />
      </div>
      {brush.tool === 'text' && (
        <div className="flex gap-2">
          <input value={brush.text} maxLength={30} onChange={(e) => set({ text: e.target.value })} aria-label="Texte" className="flex-1 border rounded-lg px-2 py-1.5" />
          <select value={brush.font} onChange={(e) => set({ font: e.target.value })} aria-label="Police" className="border rounded-lg">
            {Object.entries(FONTS).map(([name, value]) => <option key={name} value={value}>{name}</option>)}
          </select>
        </div>
      )}
      {brush.tool === 'image' && <input type="file" accept="image/*" onChange={loadImage} />}
      <Slider label="Taille" min="3" max="90" value={brush.size} onChange={(e) => set({ size: Number(e.target.value) })} />
      <Slider label="Opacité" min="0.05" max="1" step="0.05" value={brush.strength} onChange={(e) => set({ strength: Number(e.target.value) })} />
      {STAMPS.includes(brush.tool) && (
        <Slider label="Rotation" min="-180" max="180" value={brush.angle} onChange={(e) => set({ angle: Number(e.target.value) })} />
      )}
      <div className="flex gap-4">
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={brush.mirror} onChange={(e) => set({ mirror: e.target.checked })} /> Symétrie
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={brush.drips} onChange={(e) => set({ drips: e.target.checked })} /> Coulures
        </label>
      </div>
    </div>
  )
}
