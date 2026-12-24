import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, Share2, Home } from 'lucide-react'
import { getMotivationById } from '../data/motivations'
import { useLang } from '../contexts/LanguageContext'

/**
 * Carte de félicitations personnalisée selon la motivation d'achat
 */
export default function CongratsCard({ motivationId, orderSummary, onClose }) {
  const { lang, t } = useLang()
  const [visible, setVisible] = useState(false)

  const motivation = getMotivationById(motivationId)
  const congrats = motivation?.congrats?.[lang] || motivation?.congrats?.fr

  const fallback = {
    fr: {
      title: 'Merci pour votre commande !',
      message: 'Votre tee-shirt personnalisé est en préparation. Vous allez adorer le résultat.',
    },
    en: {
      title: 'Thank you for your order!',
      message: 'Your customized tee is being prepared. You’re going to love the result.',
    },
  }

  const content = congrats || fallback[lang] || fallback.fr

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50)
    return () => clearTimeout(t)
  }, [])

  const formatPrice = (price) =>
    new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price)

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 p-4">
      <div
        className={`w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        {/* Bandeau coloré */}
        <div className="bg-black text-white px-6 pt-8 pb-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,#00e676,transparent_50%)]" />
          <CheckCircle size={48} className="text-brand mx-auto mb-3 relative" />
          <h2 className="text-xl font-bold relative">{content.title}</h2>
          {motivation && (
            <span className="inline-block mt-2 text-2xl relative">{motivation.icon}</span>
          )}
        </div>

        <div className="px-6 py-5">
          <p className="text-gray-600 text-sm leading-relaxed text-center">
            {content.message}
          </p>

          {orderSummary && (
            <div className="mt-5 bg-gray-50 rounded-2xl p-4 text-sm space-y-1.5">
              {orderSummary.productName && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Produit</span>
                  <span className="font-medium">{orderSummary.productName}</span>
                </div>
              )}
              {orderSummary.colorName && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Couleur</span>
                  <span className="font-medium flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border"
                      style={{ backgroundColor: orderSummary.colorHex }}
                    />
                    {orderSummary.colorName}
                  </span>
                </div>
              )}
              {orderSummary.size && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Taille</span>
                  <span className="font-medium">{orderSummary.size}</span>
                </div>
              )}
              {orderSummary.quantity && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Qté</span>
                  <span className="font-medium">{orderSummary.quantity}</span>
                </div>
              )}
              {orderSummary.total != null && (
                <div className="flex justify-between pt-2 border-t border-gray-200 font-bold">
                  <span>{t('total')}</span>
                  <span className="text-brand">{formatPrice(orderSummary.total)}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 border border-gray-200 font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <Home size={16} />
              {lang === 'en' ? 'Continue' : 'Continuer'}
            </button>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: content.title,
                    text: content.message,
                  }).catch(() => {})
                }
              }}
              className="flex-1 bg-black text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <Share2 size={16} />
              {lang === 'en' ? 'Share' : 'Partager'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
