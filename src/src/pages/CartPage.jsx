import { Link } from 'react-router-dom'
import { ChevronLeft, Minus, Plus, Trash2 } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { useOrders } from '../contexts/OrderContext'
import { useLang } from '../contexts/LanguageContext'
import BottomNav from '../components/BottomNav'

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice } = useCart()
  const { markAbandoned } = useOrders()
  const { t, lang } = useLang()

  const formatPrice = (price) =>
    new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price)

  return (
    <div className="min-h-screen bg-gray-50 pb-36">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link
          to="/"
          className="p-1"
          onClick={() => {
            if (items.length) markAbandoned({ items, totalPrice })
          }}
          aria-label="Back"
        >
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-wide text-sm ml-2">{t('cart')}</span>
        {items.length > 0 && (
          <span className="ml-2 text-xs text-gray-400">({items.length})</span>
        )}
      </header>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center pt-24 px-6 text-center">
          <p className="text-gray-500 mb-6">{t('empty_cart')}</p>
          <Link
            to="/product/classic-tee"
            className="bg-black text-white font-bold px-8 py-3 rounded-xl active:scale-95 transition"
          >
            {t('continue_shopping')}
          </Link>
        </div>
      ) : (
        <>
          <div className="px-4 pt-4 space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 shadow-sm flex gap-4"
              >
                <div
                  className="w-20 h-20 rounded-xl flex-shrink-0 border border-gray-100"
                  style={{ backgroundColor: item.colorHex || '#eee' }}
                  title={item.colorName}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{item.productName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {item.colorName} · {item.size} · {t(`materials.${item.material}`) || item.material} ·{' '}
                    {item.styleLabel}
                  </p>
                  {item.designName && (
                    <p className="text-xs text-brand mt-0.5">Design: {item.designName}</p>
                  )}
                  <p className="font-bold text-sm mt-1">{formatPrice(item.unitPrice)}</p>

                  <div className="flex items-center gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center active:bg-gray-50"
                      aria-label="Decrease"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="font-semibold w-6 text-center tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center active:bg-gray-50"
                      aria-label="Increase"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="ml-auto p-2 text-red-500 active:bg-red-50 rounded-lg"
                      title={t('remove')}
                      aria-label={t('remove')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Sticky checkout bar above bottom nav */}
          <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-100 p-4 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
            <div className="flex justify-between items-center mb-3">
              <span className="font-semibold text-sm">{t('total')}</span>
              <span className="text-xl font-bold text-brand">{formatPrice(totalPrice)}</span>
            </div>
            <Link
              to="/checkout"
              className="block w-full text-center bg-black text-white font-bold py-3.5 rounded-xl active:scale-[0.98] transition"
            >
              {t('checkout')}
            </Link>
          </div>
        </>
      )}

      <BottomNav />
    </div>
  )
}
