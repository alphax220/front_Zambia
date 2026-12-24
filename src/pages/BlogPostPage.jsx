import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, Clock, Shirt } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'
import { getPostBySlug, getPostsByColor, getLocalized } from '../data/blogPosts'

export default function BlogPostPage() {
  const { slug } = useParams()
  const { lang } = useLang()
  const post = getPostBySlug(slug)

  const L =
    lang === 'en'
      ? {
          classic: 'Classic',
          oversize: 'Oversize',
          min: 'min read',
          back: 'Back to journal',
          shop: 'Customize this color',
          related: 'Same color, other cut',
          weight: 'Fabric weight',
        }
      : {
          classic: 'Classique',
          oversize: 'Oversize',
          min: 'min de lecture',
          back: 'Retour au journal',
          shop: 'Personnaliser cette couleur',
          related: 'Même couleur, autre coupe',
          weight: 'Grammage',
        }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <p className="text-gray-500 mb-4">Article introuvable</p>
        <Link to="/blog" className="text-brand font-semibold">
          ← Blog
        </Link>
      </div>
    )
  }

  const related = getPostsByColor(post.colorHex).filter((p) => p.slug !== post.slug)
  const isLight = ['#F5F5F0', '#F4C430', '#C2B280'].includes(post.colorHex)
  const body = getLocalized(post.body, lang)

  return (
    <div className="min-h-screen bg-[#f4f4f5] pb-28">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link to="/blog" className="p-1">
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-wide text-sm ml-2 truncate">
          {getLocalized(post.colorName, lang)}
        </span>
      </header>

      {/* Hero couleur */}
      <div
        className="h-48 w-full relative flex flex-col justify-end p-5"
        style={{
          background: `linear-gradient(165deg, ${post.colorHex} 0%, ${post.colorHex}cc 100%)`,
        }}
      >
        <span
          className={`absolute top-4 left-4 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
            post.model === 'oversize'
              ? 'bg-brand text-black'
              : isLight
                ? 'bg-black text-white'
                : 'bg-white text-black'
          }`}
        >
          {post.model === 'oversize' ? L.oversize : L.classic}
        </span>
        <div className="flex items-center gap-2 text-xs mb-1" style={{ color: isLight ? '#333' : '#eee' }}>
          <Clock size={12} />
          {post.readTime} {L.min}
          <span>·</span>
          {post.publishedAt}
        </div>
        <h1
          className="text-2xl font-bold leading-tight"
          style={{ color: isLight ? '#111' : '#fff' }}
        >
          {getLocalized(post.title, lang)}
        </h1>
      </div>

      {/* Specs */}
      <div className="px-4 -mt-4 relative z-10">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex gap-4">
          <div className="flex items-center gap-2">
            <span
              className="w-8 h-8 rounded-full border-2 border-white shadow"
              style={{ backgroundColor: post.colorHex }}
            />
            <div>
              <p className="text-[10px] text-gray-400 uppercase">Couleur</p>
              <p className="text-sm font-semibold">{getLocalized(post.colorName, lang)}</p>
            </div>
          </div>
          <div className="border-l border-gray-100 pl-4">
            <p className="text-[10px] text-gray-400 uppercase">{L.weight}</p>
            <p className="text-sm font-semibold">{post.grammage} g/m²</p>
          </div>
          <div className="border-l border-gray-100 pl-4 flex items-center gap-1">
            <Shirt size={14} className="text-gray-400" />
            <p className="text-sm font-semibold">
              {post.model === 'oversize' ? L.oversize : L.classic}
            </p>
          </div>
        </div>
      </div>

      <article className="px-4 pt-6">
        <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
          {body.split('\n').map((line, i) => {
            if (line.startsWith('**') && line.includes('**')) {
              const html = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              return (
                <p key={i} className="mb-2" dangerouslySetInnerHTML={{ __html: html }} />
              )
            }
            if (!line.trim()) return <br key={i} />
            return (
              <p key={i} className="mb-2">
                {line}
              </p>
            )
          })}
        </div>

        <div className="flex flex-wrap gap-2 mt-6">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs bg-white border border-gray-100 text-gray-600 px-2.5 py-1 rounded-full"
            >
              #{tag}
            </span>
          ))}
        </div>
      </article>

      {/* Related same color other cut */}
      {related.length > 0 && (
        <div className="px-4 mt-8">
          <p className="text-sm font-bold mb-3">{L.related}</p>
          {related.map((r) => (
            <Link
              key={r.id}
              to={`/blog/${r.slug}`}
              className="flex items-center gap-3 bg-white rounded-xl p-3 border border-gray-100 mb-2"
            >
              <span
                className="w-10 h-10 rounded-lg"
                style={{ backgroundColor: r.colorHex }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">
                  {getLocalized(r.title, lang)}
                </p>
                <p className="text-[11px] text-gray-400">
                  {r.model === 'oversize' ? L.oversize : L.classic} · {r.grammage} g/m²
                </p>
              </div>
              <span className="text-gray-400">→</span>
            </Link>
          ))}
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t p-4 z-40 flex gap-3">
        <Link
          to="/blog"
          className="flex-1 border border-gray-200 font-semibold py-3.5 rounded-xl text-center text-sm"
        >
          {L.back}
        </Link>
        <Link
          to="/product/classic-tee"
          className="flex-1 bg-black text-white font-bold py-3.5 rounded-xl text-center text-sm"
        >
          {L.shop}
        </Link>
      </div>
    </div>
  )
}
