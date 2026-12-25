import { useState, useEffect, useCallback, useRef } from 'react'
import { Heart, RefreshCw, Sparkles } from 'lucide-react'
import { useFavorites } from '../contexts/FavoritesContext'
import { useLang } from '../contexts/LanguageContext'
import { getPodRecommendations } from '../services/api'
import { pickDesigns } from '../lib/podRanking'

const INTEREST_OPTIONS = [
  { id: 'animal', label: { fr: 'Animaux', en: 'Animals' } },
  { id: 'sport', label: { fr: 'Sport', en: 'Sport' } },
  { id: 'abstract', label: { fr: 'Abstrait', en: 'Abstract' } },
  { id: 'typography', label: { fr: 'Typo', en: 'Typography' } },
  { id: 'nature', label: { fr: 'Nature', en: 'Nature' } },
]

/**
 * Print on Demand – nouveaux designs à chaque chargement
 * filtrés par centres d'intérêt + favoris
 */
export default function PodGallery({ onSelectDesign }) {
  const { interests, addInterest, removeInterest, isFavorite, toggleFavorite, favorites } =
    useFavorites()
  const { lang } = useLang()
  const [designs, setDesigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshedAt, setRefreshedAt] = useState(null)

  // Un nouveau favori ne doit pas remélanger la grille sous le doigt
  const tastes = useRef({})
  tastes.current = { interests, favorites }

  const load = useCallback(() => {
    const { interests, favorites } = tastes.current
    setLoading(true)
    getPodRecommendations({ interests, limit: 24 })
      .then((res) => {
        setDesigns(pickDesigns(res.data.designs || res.data, interests, favorites))
        setRefreshedAt(res.data.refreshed_at || new Date().toISOString())
      })
      .catch(() => {
        // Mock local si API absente
        const pool = [
          { id: 101, name: 'Lion Minimal', category: 'animal', image_path: 'https://placehold.co/400x400/1a1a1a/f5c518?text=Lion' },
          { id: 102, name: 'Wave Abstract', category: 'abstract', image_path: 'https://placehold.co/400x400/0a4d68/89c2d9?text=Wave' },
          { id: 103, name: 'Zambia Script', category: 'typography', image_path: 'https://placehold.co/400x400/111/00e676?text=Zambia' },
          { id: 104, name: 'Football Icon', category: 'sport', image_path: 'https://placehold.co/400x400/1b4332/fff?text=Ball' },
          { id: 105, name: 'Palm Tree', category: 'nature', image_path: 'https://placehold.co/400x400/2d6a4f/95d5b2?text=Palm' },
          { id: 106, name: 'Geometric Gold', category: 'abstract', image_path: 'https://placehold.co/400x400/222/d4a373?text=Geo' },
          { id: 107, name: 'Eagle Bold', category: 'animal', image_path: 'https://placehold.co/400x400/0d1b2a/e0e1dd?text=Eagle' },
          { id: 108, name: 'Afro Pattern', category: 'abstract', image_path: 'https://placehold.co/400x400/6a040f/f48c06?text=Afro' },
          { id: 109, name: 'Basketball Dunk', category: 'sport', image_path: 'https://placehold.co/400x400/370617/f72585?text=Dunk' },
          { id: 110, name: 'Mountain Peak', category: 'nature', image_path: 'https://placehold.co/400x400/212529/adb5bd?text=Peak' },
          { id: 111, name: 'Bold Numbers', category: 'typography', image_path: 'https://placehold.co/400x400/000/fff?text=23' },
          { id: 112, name: 'Sunset Gradient', category: 'abstract', image_path: 'https://placehold.co/400x400/9d0208/faa307?text=Sunset' },
        ]
        setDesigns(pickDesigns(pool, interests, favorites))
        setRefreshedAt(new Date().toISOString())
      })
      .finally(() => setLoading(false))
  }, [])

  // Au chargement de la page, puis quand les centres d'intérêt sont modifiés ici
  const [interestChoice, setInterestChoice] = useState(0)
  useEffect(() => {
    load()
  }, [load, interestChoice])

  const L = {
    fr: {
      title: 'Print on Demand',
      subtitle: 'Nouveaux designs selon vos goûts – rafraîchis à chaque visite',
      interests: 'Centres d’intérêt',
      refresh: 'Nouveaux designs',
      favorites: 'Favoris',
      empty_fav: 'Aucun favori pour l’instant',
    },
    en: {
      title: 'Print on Demand',
      subtitle: 'Fresh designs based on your tastes – refreshed every visit',
      interests: 'Interests',
      refresh: 'New designs',
      favorites: 'Favorites',
      empty_fav: 'No favorites yet',
    },
  }[lang] || { title: 'Print on Demand', subtitle: '', interests: '', refresh: '', favorites: '', empty_fav: '' }

  return (
    <div className="px-4 mt-6 pb-4">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Sparkles size={18} className="text-brand" />
          {L.title}
        </h3>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full active:scale-95"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          {L.refresh}
        </button>
      </div>
      <p className="text-xs text-gray-500 mb-3">{L.subtitle}</p>

      {/* Intérêts */}
      <p className="text-xs font-semibold text-gray-500 mb-1.5">{L.interests}</p>
      <div className="flex gap-2 flex-wrap mb-4">
        {INTEREST_OPTIONS.map((opt) => {
          const active = interests.includes(opt.id)
          return (
            <button
              key={opt.id}
              onClick={() => {
                if (active) removeInterest(opt.id)
                else addInterest(opt.id)
                setInterestChoice((n) => n + 1)
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                active ? 'bg-black text-white' : 'bg-white border border-gray-200 text-gray-700'
              }`}
            >
              {opt.label[lang] || opt.label.fr}
            </button>
          )
        })}
      </div>

      {/* Grille POD */}
      <div className="grid grid-cols-3 gap-2.5">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-gray-200 animate-pulse" />
            ))
          : designs.map((d) => (
              <div key={d.id} className="relative group">
                <button
                  onClick={() => onSelectDesign?.(d)}
                  className="w-full aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-brand transition bg-white"
                >
                  <img
                    src={d.image_path || d.thumbnail_path}
                    alt={d.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.src = `https://placehold.co/200x200/f0f0f0/999?text=${d.name?.slice(0, 2) || '?'}`
                    }}
                  />
                </button>
                <button
                  onClick={() => toggleFavorite(d)}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/90 shadow flex items-center justify-center"
                  aria-label="Favorite"
                >
                  <Heart
                    size={14}
                    className={isFavorite(d.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}
                  />
                </button>
                <p className="text-[10px] text-center mt-1 truncate text-gray-600">{d.name}</p>
              </div>
            ))}
      </div>

      {/* Favoris */}
      {favorites.length > 0 && (
        <div className="mt-5">
          <p className="text-sm font-semibold mb-2">
            {L.favorites} ({favorites.length})
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {favorites.map((f) => (
              <button
                key={f.id}
                onClick={() => onSelectDesign?.(f)}
                className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border border-gray-200 bg-white"
              >
                <img
                  src={f.image_path}
                  alt={f.name}
                  className="w-full h-full object-contain"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
