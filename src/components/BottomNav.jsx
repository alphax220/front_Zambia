import { Link, useLocation } from 'react-router-dom'
import { Home, BookOpen, Package, ShoppingCart, MessageCircle, Settings } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { useLang } from '../contexts/LanguageContext'

/**
 * Navigation inférieure mobile-first, cohérente sur toute la plateforme.
 * Inspirée des parcours e-commerce mobile (sticky, safe-area, états actifs clairs).
 */
export default function BottomNav() {
  const { pathname } = useLocation()
  const { totalItems } = useCart()
  const { t, lang } = useLang()

  const items = [
    { to: '/', icon: Home, label: 'Home', match: (p) => p === '/' },
    { to: '/blog', icon: BookOpen, label: 'Blog', match: (p) => p.startsWith('/blog') },
    {
      to: '/orders',
      icon: Package,
      label: lang === 'en' ? 'Orders' : 'Commandes',
      match: (p) => p.startsWith('/orders') || p.startsWith('/order/'),
    },
    {
      to: '/cart',
      icon: ShoppingCart,
      label: t('cart'),
      match: (p) => p === '/cart' || p === '/checkout',
      badge: totalItems,
    },
    {
      to: '/sav',
      icon: MessageCircle,
      label: 'SAV',
      match: (p) => p === '/sav',
    },
  ]

  return (
    <nav className="bottom-nav text-white lg:hidden" role="navigation" aria-label="Main">
      {items.map(({ to, icon: Icon, label, match, badge }) => {
        const active = match(pathname)
        return (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center gap-0.5 text-[10px] transition-colors ${
              active ? 'text-brand' : 'text-gray-400 hover:text-white'
            }`}
            aria-current={active ? 'page' : undefined}
          >
            <span className="relative">
              <Icon size={20} strokeWidth={active ? 2.25 : 1.75} />
              {badge > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[14px] h-3.5 px-0.5 bg-brand text-black text-[9px] font-bold rounded-full flex items-center justify-center">
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
            </span>
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
