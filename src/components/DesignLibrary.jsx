import { useState, useEffect } from 'react'
import { getDesigns, getDesignCategories } from '../services/api'
import { Search, X } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'

export default function DesignLibrary({ selectedDesign, onSelect }) {
  const { t } = useLang()
  const [designs, setDesigns] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDesignCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {
        setCategories(['abstract', 'animal', 'typography', 'sport', 'nature'])
      })
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (activeCategory) params.category = activeCategory
    if (search) params.search = search

    getDesigns(params)
      .then((res) => {
        setDesigns(res.data.data || res.data)
      })
      .catch(() => {
        setDesigns([
          { id: 1, name: 'Lion Minimal', slug: 'lion-minimal', image_path: '/mock/designs/lion.png', category: 'animal' },
          { id: 2, name: 'Wave Abstract', slug: 'wave-abstract', image_path: '/mock/designs/wave.png', category: 'abstract' },
          { id: 3, name: 'Zambia Script', slug: 'zambia-script', image_path: '/mock/designs/script.png', category: 'typography' },
          { id: 4, name: 'Football Icon', slug: 'football-icon', image_path: '/mock/designs/ball.png', category: 'sport' },
          { id: 5, name: 'Palm Tree', slug: 'palm-tree', image_path: '/mock/designs/palm.png', category: 'nature' },
          { id: 6, name: 'Geometric', slug: 'geometric', image_path: '/mock/designs/geo.png', category: 'abstract' },
        ])
      })
      .finally(() => setLoading(false))
  }, [activeCategory, search])

  return (
    <div className="bg-white rounded-t-2xl shadow-lg mt-4">
      <div className="p-4 border-b">
        <h3 className="font-bold text-lg mb-3">{t('design_library')}</h3>

        <div className="relative mb-3">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('search_design')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X size={16} className="text-gray-400" />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
              !activeCategory ? 'bg-black text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {t('all')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap capitalize ${
                activeCategory === cat ? 'bg-black text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 grid grid-cols-4 gap-3 max-h-64 overflow-y-auto">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-lg bg-gray-200 animate-pulse" />
          ))
        ) : designs.length === 0 ? (
          <p className="col-span-4 text-center text-gray-500 text-sm py-8">
            Aucun design trouvé
          </p>
        ) : (
          designs.map((design) => (
            <button
              key={design.id}
              onClick={() => onSelect(design)}
              className={`aspect-square rounded-lg overflow-hidden border-2 transition ${
                selectedDesign?.id === design.id
                  ? 'border-brand scale-105 shadow-md'
                  : 'border-transparent hover:border-gray-300'
              }`}
            >
              <img
                src={design.thumbnail_path || design.image_path}
                alt={design.name}
                className="w-full h-full object-contain bg-white"
                onError={(e) => {
                  e.target.src = `https://placehold.co/120x120/f0f0f0/999?text=${design.name.slice(0, 2)}`
                }}
              />
            </button>
          ))
        )}
      </div>
    </div>
  )
}
