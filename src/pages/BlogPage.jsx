import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Clock, ArrowRight, Shirt } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'
import BottomNav from '../components/BottomNav'
import {
  getPostsByModel,
  uniqueColors,
  getLocalized,
  blogPosts,
} from '../data/blogPosts'

export default function BlogPage() {
  const { lang } = useLang()
  const [filter, setFilter] = useState('all') // all | classic | oversize
  const [colorFilter, setColorFilter] = useState(null)

  const colors = useMemo(() => uniqueColors(), [])

  const posts = useMemo(() => {
    let list = getPostsByModel(filter)
    if (colorFilter) {
      list = list.filter((p) => p.colorHex === colorFilter)
    }
    return list
  }, [filter, colorFilter])

  const featured = blogPosts.filter((p) => p.featured).slice(0, 1)[0]

  const L =
    lang === 'en'
      ? {
          title: 'Color journal',
          subtitle: 'Solid-color tees only — classic cut vs oversize, explained.',
          all: 'All',
          classic: 'Classic',
          oversize: 'Oversize',
          min: 'min read',
          shop: 'Customize',
          compare: 'Classic vs Oversize',
          compareBody:
            'Classic: structured fit, ~180 g/m², clean everyday silhouette. Oversize: roomy volume, ~200 g/m², street attitude.',
          featured: 'Featured',
          colors: 'Filter by color',
          empty: 'No articles for this filter',
        }
      : {
          title: 'Journal des couleurs',
          subtitle: 'Tee-shirts unicolores uniquement — coupe classique vs oversize, décryptés.',
          all: 'Tous',
          classic: 'Classiques',
          oversize: 'Oversize',
          min: 'min de lecture',
          shop: 'Personnaliser',
          compare: 'Classique vs Oversize',
          compareBody:
            'Classique : coupe structurée, ~180 g/m², silhouette nette au quotidien. Oversize : volume généreux, ~200 g/m², attitude street.',
          featured: 'À la une',
          colors: 'Filtrer par couleur',
          empty: 'Aucun article pour ce filtre',
        }

  return (
    <div className="min-h-screen bg-[#f4f4f5] pb-28">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link to="/" className="p-1">
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-wide text-sm ml-2">{L.title}</span>
      </header>

      {/* Hero */}
      <div className="bg-black text-white px-4 pt-6 pb-8">
        <p className="text-[10px] uppercase tracking-[0.2em] text-brand font-bold mb-2">
          Zambia Store
        </p>
        <h1 className="text-2xl font-bold leading-tight">{L.title}</h1>
        <p className="text-sm text-gray-400 mt-2 max-w-sm">{L.subtitle}</p>
      </div>

      <div className="px-4 -mt-4">
        {/* Compare card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Shirt size={16} className="text-brand" />
            <p className="text-sm font-bold">{L.compare}</p>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">{L.compareBody}</p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              onClick={() => setFilter('classic')}
              className={`rounded-xl p-3 text-left border-2 transition ${
                filter === 'classic' ? 'border-black bg-black text-white' : 'border-gray-100 bg-gray-50'
              }`}
            >
              <p className="text-xs font-bold">{L.classic}</p>
              <p className={`text-[10px] mt-0.5 ${filter === 'classic' ? 'text-gray-300' : 'text-gray-400'}`}>
                ~180 g/m²
              </p>
            </button>
            <button
              onClick={() => setFilter('oversize')}
              className={`rounded-xl p-3 text-left border-2 transition ${
                filter === 'oversize' ? 'border-black bg-black text-white' : 'border-gray-100 bg-gray-50'
              }`}
            >
              <p className="text-xs font-bold">{L.oversize}</p>
              <p className={`text-[10px] mt-0.5 ${filter === 'oversize' ? 'text-gray-300' : 'text-gray-400'}`}>
                ~200 g/m²
              </p>
            </button>
          </div>
        </div>

        {/* Filtres pills */}
        <div className="flex gap-2 mb-3 overflow-x-auto scrollbar-hide pb-1">
          {[
            { key: 'all', label: L.all },
            { key: 'classic', label: L.classic },
            { key: 'oversize', label: L.oversize },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition ${
                filter === f.key ? 'bg-black text-white' : 'bg-white border border-gray-200 text-gray-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Couleurs */}
        <p className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold mb-2">
          {L.colors}
        </p>
        <div className="flex gap-2 mb-5 flex-wrap">
          <button
            onClick={() => setColorFilter(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
              !colorFilter ? 'bg-black text-white border-black' : 'bg-white border-gray-200'
            }`}
          >
            {L.all}
          </button>
          {colors.map((c) => (
            <button
              key={c.hex}
              onClick={() => setColorFilter(colorFilter === c.hex ? null : c.hex)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition ${
                colorFilter === c.hex ? 'border-black ring-1 ring-black' : 'border-gray-200 bg-white'
              }`}
              title={getLocalized(c.name, lang)}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-gray-200"
                style={{ backgroundColor: c.hex }}
              />
              {getLocalized(c.name, lang)}
            </button>
          ))}
        </div>

        {/* Featured */}
        {featured && filter === 'all' && !colorFilter && (
          <Link
            to={`/blog/${featured.slug}`}
            className="block mb-5 rounded-2xl overflow-hidden shadow-sm border border-gray-100 bg-white"
          >
            <div
              className="h-40 relative flex items-end p-4"
              style={{
                background: `linear-gradient(160deg, ${featured.colorHex}ee, ${featured.colorHex}99)`,
              }}
            >
              <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider bg-brand text-black px-2 py-1 rounded-full">
                {L.featured}
              </span>
              <span
                className={`absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                  featured.model === 'oversize' ? 'bg-white text-black' : 'bg-black text-white'
                }`}
              >
                {featured.model === 'oversize' ? L.oversize : L.classic}
              </span>
              <div>
                <p className="text-white font-bold text-lg leading-snug drop-shadow">
                  {getLocalized(featured.title, lang)}
                </p>
              </div>
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-500 line-clamp-2">
                {getLocalized(featured.excerpt, lang)}
              </p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock size={12} />
                  {featured.readTime} {L.min}
                </span>
                <span className="text-xs font-bold flex items-center gap-1">
                  →
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Liste */}
        <div className="space-y-3">
          {posts.length === 0 && (
            <p className="text-center text-gray-400 py-12 text-sm">{L.empty}</p>
          )}
          {posts.map((post) => {
            const isLight = ['#F5F5F0', '#F4C430', '#C2B280'].includes(post.colorHex)
            return (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="flex gap-3 bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm active:scale-[0.99] transition"
              >
                <div
                  className="w-24 flex-shrink-0 relative"
                  style={{ backgroundColor: post.colorHex }}
                >
                  <span
                    className={`absolute bottom-2 left-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      post.model === 'oversize'
                        ? 'bg-brand text-black'
                        : isLight
                          ? 'bg-black text-white'
                          : 'bg-white text-black'
                    }`}
                  >
                    {post.model === 'oversize' ? 'OS' : 'CL'}
                  </span>
                </div>
                <div className="flex-1 py-3 pr-3 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-gray-200"
                      style={{ backgroundColor: post.colorHex }}
                    />
                    <span className="text-[11px] text-gray-500">
                      {getLocalized(post.colorName, lang)}
                    </span>
                    <span className="text-[11px] text-gray-400 ml-auto flex items-center gap-0.5">
                      <Clock size={10} />
                      {post.readTime} min
                    </span>
                  </div>
                  <h2 className="font-bold text-sm leading-snug line-clamp-2">
                    {getLocalized(post.title, lang)}
                  </h2>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                    {getLocalized(post.excerpt, lang)}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-1.5">
                    {post.grammage} g/m² · {post.publishedAt}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
