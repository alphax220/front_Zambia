import { Link } from 'react-router-dom'
import { ChevronLeft, Package } from 'lucide-react'
import { useOrders, STATUS_LABELS } from '../contexts/OrderContext'
import { useLang } from '../contexts/LanguageContext'
import BottomNav from '../components/BottomNav'

export default function OrdersListPage() {
  const { orders } = useOrders()
  const { lang } = useLang()
  const labels = STATUS_LABELS[lang] || STATUS_LABELS.fr

  const formatPrice = (price) =>
    new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price)

  const L =
    lang === 'en'
      ? { title: 'My orders', empty: 'No orders yet', shop: 'Start shopping' }
      : { title: 'Mes commandes', empty: 'Aucune commande', shop: 'Commencer mes achats' }

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link to="/" className="p-1" aria-label="Back">
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-wide text-sm ml-2">{L.title}</span>
      </header>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center pt-24 px-6 text-center">
          <Package size={40} className="text-gray-300 mb-3" />
          <p className="text-gray-500 mb-4">{L.empty}</p>
          <Link
            to="/product/classic-tee"
            className="bg-black text-white font-bold px-6 py-3 rounded-xl active:scale-95 transition"
          >
            {L.shop}
          </Link>
        </div>
      ) : (
        <div className="px-4 pt-4 space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/order/${o.id}`}
              className="block bg-white rounded-2xl p-4 border border-gray-100 shadow-sm active:scale-[0.99] transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-mono text-xs text-gray-400">{o.id}</p>
                  <p className="font-semibold text-sm mt-0.5">
                    {o.items.length} article{o.items.length > 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(o.createdAt).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-brand text-sm">{formatPrice(o.totalPrice)}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100">
                    {labels[o.status]}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <BottomNav />
    </div>
  )
}
