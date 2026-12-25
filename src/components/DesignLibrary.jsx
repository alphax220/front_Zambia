import { useState, useEffect, useMemo } from 'react'
import { getDesigns, getDesignCategories } from '../services/api'
import { Search, X, Check } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'

/** Designs de secours avec URLs fiables (placehold.co) */
const FALLBACK_DESIGNS = [
  {
    id: 1,
    name: 'Lion Minimal',
    slug: 'lion-minimal',
    category: 'animal',
    image_path: 'https://placehold.co/400x400/1a1a1a/f5c518?text=Lion',
  },
  {
    id: 2,
    name: 'Wave Abstract',
    slug: 'wave-abstract',
    category: 'abstract',
    image_path: 'https://placehold.co/400x400/0a4d68/89c2d9?text=Wave',
  },
  {
    id: 3,
    name: 'Zambia Script',
    slug: 'zambia-script',
    category: 'typography',
    image_path: 'https://placehold.co/400x400/111/00e676?text=Zambia',
  },
  {
    id: 4,
    name: 'Football Icon',
    slug: 'football-icon',
    category: 'sport',
    image_path: 'https://placehold.co/400x400/1b4332/fff?text=Ball',
  },
  {
    id: 5,
    name: 'Palm Tree',
    slug: 'palm-tree',
    category: 'nature',
    image_path: 'https://placehold.co/400x400/2d6a4f/95d5b2?text=Palm',
  },
  {
    id: 6,
    name: 'Geometric',
    slug: 'geometric',
    category: 'abstract',
    image_path: 'https://placehold.co/400x400/222/d4a373?text=Geo',
  },
  {
    id: 7,
    name: 'Eagle Bold',
    slug: 'eagle-bold',
    category: 'animal',
    image_path: 'https://placehold.co/400x400/0d1b2a/e0e1dd?text=Eagle',
  },
  {
    id: 8,
    name: 'Afro Pattern',
    slug: 'afro-pattern',
    category: 'abstract',
    image_path: 'https://placehold.co/400x400/6a040f/f48c06?text=Afro',
  },
]

const FALLBACK_CATEGORIES = ['abstract', 'animal', 'typography', 'sport', 'nature']

export default function DesignLibrary({ selectedDesign, onSelect }) {
  const { t, lang } = useLang()
  const [designs, setDesigns] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDesignCategories()
      .then((res) => {
        const cats = res.data
        setCategories(Array.isArray(cats) ? cats : FALLBACK_CATEGORIES)
      })
      .catch(() => setCategories(FALLBACK_CATEGORIES))
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const params = {}
    if (activeCategory) params.category = activeCategory
    if (search.trim()) params.search = search.trim()

    getDesigns(params)
      .then((res) => {
        if (cancelled) return
        const list = res.data?.data || res.data
        setDesigns(Array.isArray(list) && list.length ? list : FALLBACK_DESIGNS)
      })
      .catch(() => {
        if (cancelled) return
        let list = [...FALLBACK_DESIGNS]
        if (activeCategory) {
          list = list.filter((d) => d.category === activeCategory)
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase()
          list = list.filter(
            (d) =>
              d.name.toLowerCase().includes(q) ||
              d.category.toLowerCase().includes(q)
          )
        }
        setDesigns(list)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [activeCategory, search])

  const emptyLabel =
    lang === 'en' ? 'No design found' : 'Aucun design trouvé'

  return (
    <div className="px-4 mt-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-lg mb-3">{t('design_library')}</h3>

          <div className="relative mb-3">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder={t('search_design')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                aria-label="Clear"
              >
                <X size={16} className="text-gray-400" />
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              type="button"
              onClick={() => setActiveCategory(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                !activeCategory
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {t('all')}
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() =>
                  setActiveCategory(activeCategory === cat ? null : cat)
                }
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap capitalize transition ${
                  activeCategory === cat
                    ? 'bg-black text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="aspect-square rounded-xl bg-gray-100 animate-pulse"
                />
              ))}
            </div>
          ) : designs.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">{emptyLabel}</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {designs.map((d) => {
                const selected = selectedDesign?.id === d.id
                return (
                  <button
                    type="button"
                    key={d.id}
                    onClick={() => onSelect?.(selected ? null : d)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                      selected
                        ? 'border-brand ring-2 ring-brand/30'
                        : 'border-transparent hover:border-gray-200'
                    }`}
                    title={d.name}
                  >
                    <img
                      src={d.image_path || d.thumbnail_path}
                      alt={d.name}
                      className="w-full h-full object-cover bg-gray-100"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = `https://placehold.co/400x400/222/aaa?text=${encodeURIComponent(
                          d.name?.slice(0, 8) || 'Design'
                        )}`
                      }}
                    />
                    {selected && (
                      <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-brand text-black flex items-center justify-center shadow">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                    <span className="absolute bottom-0 inset-x-0 bg-black/55 text-white text-[10px] font-medium px-1.5 py-1 truncate">
                      {d.name}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
