import { Routes, Route, Link } from 'react-router-dom'
import PageTransition from './components/PageTransition'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderPage from './pages/OrderPage'
import OrdersListPage from './pages/OrdersListPage'
import SavPage from './pages/SavPage'
import BlogPage from './pages/BlogPage'
import BlogPostPage from './pages/BlogPostPage'
import AdminPublishPage from './pages/AdminPublishPage'
import AdminColorsPage from './pages/AdminColorsPage'
import MusicPlayer from './components/MusicPlayer'
import RetargetBanner from './components/RetargetBanner'
import BottomNav from './components/BottomNav'
import { useLang } from './contexts/LanguageContext'
import { useCart } from './contexts/CartContext'
import {
  ShoppingCart,
  Globe,
  BookOpen,
  Package,
  Shirt,
  Sparkles,
  Headphones,
  MessageCircle,
  Layers,
  Palette,
  Heart,
} from 'lucide-react'

function DesktopHeader() {
  const { t, lang, toggleLang } = useLang()
  const { totalItems } = useCart()

  return (
    <header className="hidden lg:block sticky top-0 z-50 bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="font-black text-xl tracking-tight">ZAMBIA</span>
          <span className="text-[10px] font-bold bg-brand text-black px-1.5 py-0.5 rounded leading-none">
            STORE
          </span>
        </Link>

        <nav className="flex items-center gap-7 text-sm font-medium">
          <Link to="/product/classic-tee" className="hover:text-brand transition">
            {lang === 'en' ? 'Shop' : 'Boutique'}
          </Link>
          <Link to="/blog" className="hover:text-brand transition">
            Blog
          </Link>
          <Link to="/orders" className="hover:text-brand transition">
            {lang === 'en' ? 'Orders' : 'Commandes'}
          </Link>
          <Link to="/sav" className="hover:text-brand transition">
            SAV
          </Link>
          <Link to="/admin/colors" className="hover:text-brand transition text-gray-400">
            Admin
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1.5 text-xs border border-white/25 rounded-full px-3 py-1.5 hover:border-brand/60 transition"
            title={t('language')}
          >
            <Globe size={14} />
            {lang.toUpperCase()}
          </button>
          <Link to="/cart" className="relative p-1.5 hover:text-brand transition" aria-label={t('cart')}>
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 bg-brand text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
      <div className="h-1 bg-brand" />
    </header>
  )
}

function Home() {
  const { t, lang, toggleLang } = useLang()
  const { totalItems } = useCart()

  const features = [
    {
      to: '/product/classic-tee',
      icon: Shirt,
      title: lang === 'en' ? 'Customize' : 'Personnaliser',
      desc: lang === 'en' ? 'Size, color, material, design' : 'Taille, couleur, matière, design',
      color: 'bg-brand/15 text-brand',
    },
    {
      to: '/blog',
      icon: BookOpen,
      title: 'Blog',
      desc: lang === 'en' ? 'Unique colors · Classic & Oversize' : 'Couleurs uniques · Classic & Oversize',
      color: 'bg-violet-500/15 text-violet-400',
    },
    {
      to: '/orders',
      icon: Package,
      title: lang === 'en' ? 'My orders' : 'Mes commandes',
      desc: lang === 'en' ? 'Track, receipt, payment' : 'Suivi, reçu, paiement',
      color: 'bg-sky-500/15 text-sky-400',
    },
    {
      to: '/sav',
      icon: MessageCircle,
      title: 'SAV',
      desc: lang === 'en' ? 'After-sales support' : 'Service après-vente',
      color: 'bg-amber-500/15 text-amber-400',
    },
  ]

  return (
    <div className="min-h-screen bg-black text-white flex flex-col lg:pb-0 pb-20">
      {/* Mobile header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 sticky top-0 z-30 bg-black/90 backdrop-blur">
        <span className="font-bold tracking-[0.2em] text-sm">ZAMBIA</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1 text-xs border border-white/25 rounded-full px-2.5 py-1 hover:border-brand/60 transition"
            title={t('language')}
            aria-label={t('language')}
          >
            <Globe size={14} />
            {lang.toUpperCase()}
          </button>
          <Link to="/cart" className="relative p-1" aria-label={t('cart')}>
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-0.5 bg-brand text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Desktop header */}
      <DesktopHeader />

      <main className="flex-1">
        {/* Hero — mobile & desktop */}
        <section className="text-center px-4 pt-10 pb-12 lg:pt-20 lg:pb-16 max-w-4xl mx-auto">
          <p className="text-brand text-xs font-semibold tracking-widest uppercase mb-3">
            {lang === 'en' ? 'Print · Style · Africa' : 'Impression · Style · Afrique'}
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold mb-4 leading-tight tracking-tight">
            {t('home_title')}
          </h1>
          <p className="text-gray-400 text-sm sm:text-base lg:text-lg max-w-xl mx-auto mb-8 lg:mb-10">
            {t('home_subtitle')}
          </p>
          <Link
            to="/product/classic-tee"
            className="inline-flex items-center gap-2 bg-brand text-black font-bold px-8 py-3.5 lg:px-10 lg:py-4 rounded-xl active:scale-95 transition shadow-lg shadow-brand/20 hover:bg-brand-dark"
          >
            <Sparkles size={18} />
            {t('see_classic')}
          </Link>
        </section>

        {/* Feature grid */}
        <section className="px-4 lg:px-6 max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5 mb-10 lg:mb-16">
          {features.map((f) => (
            <Link
              key={f.to}
              to={f.to}
              className="card-lift rounded-2xl bg-white/5 border border-white/10 p-4 lg:p-6 hover:border-white/25 transition"
            >
              <div className={`w-9 h-9 lg:w-11 lg:h-11 rounded-xl flex items-center justify-center mb-3 ${f.color}`}>
                <f.icon size={18} />
              </div>
              <p className="font-semibold text-sm lg:text-base">{f.title}</p>
              <p className="text-[11px] lg:text-xs text-gray-400 mt-0.5 leading-snug">{f.desc}</p>
            </Link>
          ))}
        </section>

        {/* Highlights */}
        <section className="px-4 lg:px-6 max-w-5xl mx-auto space-y-3 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-5 mb-10 lg:mb-16">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider lg:col-span-3 mb-1">
            {lang === 'en' ? 'Experience' : 'Expérience'}
          </p>
          <div className="rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 p-4 lg:p-5 flex gap-3 items-start">
            <Layers size={20} className="text-brand flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-sm">
                {lang === 'en' ? '3D view & fabric weight' : 'Vue 3D & grammage'}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {lang === 'en'
                  ? 'Rotate the tee, feel the weight before you buy.'
                  : 'Tournez le tee, appréciez le grammage avant d’acheter.'}
              </p>
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 p-4 lg:p-5 flex gap-3 items-start">
            <Headphones size={20} className="text-brand flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-sm">
                {lang === 'en' ? 'Music while you browse' : 'Ambiance musicale'}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {lang === 'en'
                  ? 'Control playback from the floating player.'
                  : 'Contrôlez la lecture depuis le lecteur flottant.'}
              </p>
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 p-4 lg:p-5 flex gap-3 items-start">
            <Palette size={20} className="text-brand flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-sm">
                {lang === 'en' ? 'Print on demand & favorites' : 'Print on Demand & favoris'}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {lang === 'en'
                  ? 'Fresh designs on each visit — save your favourites.'
                  : 'Nouveaux designs à chaque visite — enregistrez vos favoris.'}
              </p>
            </div>
          </div>
        </section>

        {/* Admin shortcuts */}
        <section className="px-4 lg:px-6 max-w-5xl mx-auto border-t border-white/10 pt-6 pb-12 lg:pb-20">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            {lang === 'en' ? 'Admin tools' : 'Outils admin'}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/colors"
              className="text-xs border border-white/20 rounded-full px-3 py-1.5 text-gray-300 hover:text-white hover:border-brand/50 transition"
            >
              {lang === 'en' ? 'Color names' : 'Noms de couleurs'}
            </Link>
            <Link
              to="/admin/publish"
              className="text-xs border border-white/20 rounded-full px-3 py-1.5 text-gray-300 hover:text-white hover:border-brand/50 transition"
            >
              {lang === 'en' ? 'Social publish' : 'Publication réseaux'}
            </Link>
          </div>
        </section>
      </main>

      {/* Bottom nav — mobile only */}
      <div className="lg:hidden">
        <BottomNav />
      </div>
    </div>
  )
}

function AnimatedRoutes() {
  return (
    <PageTransition>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order/:id" element={<OrderPage />} />
        <Route path="/orders" element={<OrdersListPage />} />
        <Route path="/sav" element={<SavPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/admin/publish" element={<AdminPublishPage />} />
        <Route path="/admin/colors" element={<AdminColorsPage />} />
      </Routes>
    </PageTransition>
  )
}

export default function App() {
  return (
    <>
      <RetargetBanner />
      <AnimatedRoutes />
      <MusicPlayer />
    </>
  )
}
