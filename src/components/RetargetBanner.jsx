import { Link } from 'react-router-dom'
import { X, ShoppingBag } from 'lucide-react'
import { useOrders } from '../contexts/OrderContext'
import { useCart } from '../contexts/CartContext'
import { useLang } from '../contexts/LanguageContext'

/**
 * Bannière retargeting – prospects n'ayant pas finalisé l'achat
 * Affichée si un panier a été abandonné
 */
export default function RetargetBanner() {
  const { abandoned, dismissAbandoned, markReminded } = useOrders()
  const { addItem, items } = useCart()
  const { lang } = useLang()

  if (!abandoned?.items?.length) return null
  // Ne pas montrer si le panier actuel a déjà des articles
  if (items.length > 0) return null

  const L = lang === 'en'
    ? {
        title: 'You left items behind',
        subtitle: 'Complete your order — your selection is still available.',
        cta: 'Resume checkout',
        dismiss: 'Dismiss',
      }
    : {
        title: 'Vous avez laissé des articles',
        subtitle: 'Finalisez votre commande — votre sélection est toujours disponible.',
        cta: 'Reprendre ma commande',
        dismiss: 'Fermer',
      }

  const resume = () => {
    // Restaurer les articles dans le panier
    abandoned.items.forEach((item) => {
      addItem({ ...item, quantity: item.quantity || 1 })
    })
    markReminded()
    dismissAbandoned()
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] p-3 pointer-events-none">
      <div className="max-w-lg mx-auto bg-black text-white rounded-2xl shadow-2xl p-4 pointer-events-auto border border-white/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand/20 flex items-center justify-center flex-shrink-0">
            <ShoppingBag size={20} className="text-brand" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm">{L.title}</p>
            <p className="text-xs text-gray-400 mt-0.5">{L.subtitle}</p>
            <div className="flex gap-2 mt-3">
              <Link
                to="/checkout"
                onClick={resume}
                className="bg-brand text-black text-xs font-bold px-4 py-2 rounded-lg"
              >
                {L.cta}
              </Link>
              <button
                onClick={dismissAbandoned}
                className="text-xs text-gray-400 px-2 py-2"
              >
                {L.dismiss}
              </button>
            </div>
          </div>
          <button onClick={dismissAbandoned} className="text-gray-500 p-1">
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
