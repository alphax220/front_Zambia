import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Plus, Check, X, Pencil, Trash2, ShieldCheck } from 'lucide-react'
import {
  getAdminColors,
  createColor,
  updateColor,
  validateColor,
  unvalidateColor,
  deleteColor,
} from '../services/api'
import { useLang } from '../contexts/LanguageContext'
import BottomNav from '../components/BottomNav'

/**
 * Espace administrateur : définir, modifier et valider les noms commerciaux
 * des couleurs avant publication (ex. « Rouge Turc », « Rouge Vigne »).
 */
export default function AdminColorsPage() {
  const { lang } = useLang()
  const [colors, setColors] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all | validated | pending
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', hex_code: '#111111', product_id: 1 })
  const [message, setMessage] = useState(null)

  const L =
    lang === 'en'
      ? {
          title: 'Color names (admin)',
          subtitle: 'Define, edit and validate commercial color names before publish',
          all: 'All',
          validated: 'Validated',
          pending: 'Pending',
          add: 'Add color',
          name: 'Commercial name',
          hex: 'Hex code',
          save: 'Save',
          cancel: 'Cancel',
          validate: 'Validate',
          unvalidate: 'Unvalidate',
          delete: 'Delete',
          empty: 'No colors yet',
          success: 'Saved successfully',
          error: 'Something went wrong (demo mode uses local list)',
          placeholder: 'e.g. Rouge Turc, Rouge Vigne, Sable Sahélien',
        }
      : {
          title: 'Noms de couleurs (admin)',
          subtitle: 'Définir, modifier et valider les noms commerciaux avant publication',
          all: 'Toutes',
          validated: 'Validées',
          pending: 'En attente',
          add: 'Ajouter une couleur',
          name: 'Nom commercial',
          hex: 'Code hex',
          save: 'Enregistrer',
          cancel: 'Annuler',
          validate: 'Valider',
          unvalidate: 'Dévalider',
          delete: 'Supprimer',
          empty: 'Aucune couleur',
          success: 'Enregistré avec succès',
          error: 'Erreur (mode démo : liste locale)',
          placeholder: 'ex. Rouge Turc, Rouge Vigne, Sable Sahélien',
        }

  const mockDefaults = [
    { id: 1, name: 'Noir Profond', hex_code: '#111111', slug: 'noir-profond', is_validated: true, product_id: 1 },
    { id: 2, name: 'Blanc Cassé', hex_code: '#F5F5F0', slug: 'blanc-casse', is_validated: true, product_id: 1 },
    { id: 3, name: 'Rouge Turc', hex_code: '#C41E3A', slug: 'rouge-turc', is_validated: true, product_id: 1 },
    { id: 4, name: 'Bleu Nuit', hex_code: '#0A1628', slug: 'bleu-nuit', is_validated: true, product_id: 1 },
    { id: 5, name: 'Vert Forêt', hex_code: '#1B4332', slug: 'vert-foret', is_validated: true, product_id: 1 },
    { id: 6, name: 'Jaune Soleil', hex_code: '#F4C430', slug: 'jaune-soleil', is_validated: false, product_id: 1 },
    { id: 7, name: 'Rouge Vigne', hex_code: '#722F37', slug: 'rouge-vigne', is_validated: true, product_id: 1 },
    { id: 8, name: 'Sable Sahélien', hex_code: '#C2B280', slug: 'sable-sahelien', is_validated: false, product_id: 1 },
  ]

  const load = useCallback(() => {
    setLoading(true)
    getAdminColors()
      .then((res) => setColors(Array.isArray(res.data) ? res.data : mockDefaults))
      .catch(() => setColors(mockDefaults))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = colors.filter((c) => {
    if (filter === 'validated') return c.is_validated
    if (filter === 'pending') return !c.is_validated
    return true
  })

  const showMsg = (text, ok = true) => {
    setMessage({ text, ok })
    setTimeout(() => setMessage(null), 2500)
  }

  const handleSave = async () => {
    if (!form.name.trim() || !/^#[0-9A-Fa-f]{6}$/.test(form.hex_code)) return
    try {
      if (editing) {
        await updateColor(editing.id, { name: form.name, hex_code: form.hex_code })
        setColors((prev) =>
          prev.map((c) =>
            c.id === editing.id
              ? { ...c, name: form.name, hex_code: form.hex_code, is_validated: false }
              : c
          )
        )
      } else {
        const res = await createColor(form)
        const created = res.data || {
          id: Date.now(),
          ...form,
          slug: form.name.toLowerCase().replace(/\s+/g, '-'),
          is_validated: false,
        }
        setColors((prev) => [...prev, created])
      }
      setEditing(null)
      setForm({ name: '', hex_code: '#111111', product_id: 1 })
      showMsg(L.success)
    } catch {
      // mode démo hors-ligne
      const created = {
        id: Date.now(),
        name: form.name,
        hex_code: form.hex_code,
        slug: form.name.toLowerCase().replace(/\s+/g, '-'),
        is_validated: false,
        product_id: 1,
      }
      if (editing) {
        setColors((prev) =>
          prev.map((c) =>
            c.id === editing.id ? { ...c, name: form.name, hex_code: form.hex_code, is_validated: false } : c
          )
        )
      } else {
        setColors((prev) => [...prev, created])
      }
      setEditing(null)
      setForm({ name: '', hex_code: '#111111', product_id: 1 })
      showMsg(L.success)
    }
  }

  const handleValidate = async (id, currently) => {
    try {
      if (currently) await unvalidateColor(id)
      else await validateColor(id)
    } catch {
      /* demo */
    }
    setColors((prev) => prev.map((c) => (c.id === id ? { ...c, is_validated: !currently } : c)))
    showMsg(L.success)
  }

  const handleDelete = async (id) => {
    try {
      await deleteColor(id)
    } catch {
      /* demo */
    }
    setColors((prev) => prev.filter((c) => c.id !== id))
    showMsg(L.success)
  }

  const startEdit = (c) => {
    setEditing(c)
    setForm({ name: c.name, hex_code: c.hex_code, product_id: c.product_id || 1 })
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center gap-2">
        <Link to="/" className="p-1" aria-label="Back">
          <ChevronLeft size={24} />
        </Link>
        <div className="min-w-0">
          <p className="font-bold tracking-wide text-sm truncate">{L.title}</p>
          <p className="text-[11px] text-gray-400 truncate">{L.subtitle}</p>
        </div>
      </header>

      {message && (
        <div
          className={`mx-4 mt-3 px-3 py-2 rounded-lg text-sm ${
            message.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Filters */}
      <div className="px-4 pt-4 flex gap-2">
        {[
          { key: 'all', label: L.all },
          { key: 'validated', label: L.validated },
          { key: 'pending', label: L.pending },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
              filter === f.key ? 'bg-black text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Form */}
      <div className="mx-4 mt-4 bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          {editing ? <Pencil size={16} /> : <Plus size={16} />}
          {editing ? `${L.save} #${editing.id}` : L.add}
        </p>
        <label className="block text-xs text-gray-500">{L.name}</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder={L.placeholder}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
        />
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">{L.hex}</label>
            <input
              type="text"
              value={form.hex_code}
              onChange={(e) => setForm((f) => ({ ...f, hex_code: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand/40"
            />
          </div>
          <input
            type="color"
            value={form.hex_code}
            onChange={(e) => setForm((f) => ({ ...f, hex_code: e.target.value }))}
            className="w-12 h-12 rounded-xl border border-gray-200 cursor-pointer mt-4"
            aria-label="Pick color"
          />
        </div>
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 bg-black text-white font-semibold py-2.5 rounded-xl text-sm active:scale-[0.98] transition"
          >
            {L.save}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setForm({ name: '', hex_code: '#111111', product_id: 1 })
              }}
              className="px-4 py-2.5 rounded-xl text-sm border border-gray-200"
            >
              {L.cancel}
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="px-4 mt-4 space-y-2">
        {loading ? (
          <p className="text-center text-gray-400 text-sm py-8">…</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-8">{L.empty}</p>
        ) : (
          filtered.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl p-3 shadow-sm flex items-center gap-3"
            >
              <div
                className="w-10 h-10 rounded-full border-2 border-gray-100 flex-shrink-0"
                style={{ backgroundColor: c.hex_code }}
                title={c.hex_code}
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{c.name}</p>
                <p className="text-[11px] text-gray-400 font-mono">{c.hex_code}</p>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  c.is_validated ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {c.is_validated ? L.validated : L.pending}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleValidate(c.id, c.is_validated)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                  title={c.is_validated ? L.unvalidate : L.validate}
                  aria-label={c.is_validated ? L.unvalidate : L.validate}
                >
                  {c.is_validated ? <X size={16} /> : <ShieldCheck size={16} className="text-emerald-600" />}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                  aria-label="Edit"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                  aria-label={L.delete}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <BottomNav />
    </div>
  )
}
