import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, Check, CreditCard, Smartphone, Building2, Truck } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { useOrders } from '../contexts/OrderContext'
import { useLang } from '../contexts/LanguageContext'

const PAYMENT_METHODS = [
  { id: 'mobile_money', icon: Smartphone, fr: 'Mobile Money', en: 'Mobile Money', desc: { fr: 'Airtel, Moov, M-Pesa', en: 'Airtel, Moov, M-Pesa' } },
  { id: 'bank_transfer', icon: Building2, fr: 'Virement bancaire', en: 'Bank transfer', desc: { fr: 'Sous 24–48h', en: 'Within 24–48h' } },
  { id: 'cash_on_delivery', icon: Truck, fr: 'Paiement à la livraison', en: 'Cash on delivery', desc: { fr: 'Espèces au livreur', en: 'Cash to the courier' } },
]

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const { createOrder, markAbandoned } = useOrders()
  const { lang, t } = useLang()
  const navigate = useNavigate()

  const [step, setStep] = useState(0) // 0 info, 1 payment, 2 done handled by redirect
  const [method, setMethod] = useState('mobile_money')
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    address: '',
    notes: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const L = lang === 'en'
    ? {
        title: 'Checkout',
        steps: ['Your info', 'Payment', 'Confirm'],
        name: 'Full name',
        phone: 'Phone',
        email: 'Email',
        city: 'City',
        address: 'Delivery address',
        notes: 'Notes (optional)',
        next: 'Continue',
        back: 'Back',
        pay: 'Confirm order',
        total: 'Total',
        empty: 'Your cart is empty',
        method: 'Payment method',
      }
    : {
        title: 'Commande',
        steps: ['Vos infos', 'Paiement', 'Confirmation'],
        name: 'Nom complet',
        phone: 'Téléphone',
        email: 'Email',
        city: 'Ville',
        address: 'Adresse de livraison',
        notes: 'Notes (optionnel)',
        next: 'Continuer',
        back: 'Retour',
        pay: 'Confirmer la commande',
        total: 'Total',
        empty: 'Votre panier est vide',
        method: 'Mode de paiement',
      }

  const formatPrice = (price) =>
    new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const canNextInfo = form.name && form.phone && form.city && form.address

  const handleConfirm = async () => {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 600))

    const primaryMotivation =
      items.find((i) => i.motivationId)?.motivationId || null

    const order = createOrder({
      items: items.map((i) => ({ ...i })),
      totalPrice,
      customer: { ...form },
      paymentMethod: method,
      // Motivation principale pour la carte de félicitations
      motivationId: primaryMotivation,
    })

    clearCart()
    setSubmitting(false)
    navigate(`/order/${order.id}?new=1`)
  }

  // Si l'utilisateur quitte sans finir, on marque abandon (retargeting)
  const handleLeave = () => {
    if (items.length) {
      markAbandoned({ items, totalPrice })
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-black text-white px-4 py-3 flex items-center">
          <Link to="/cart" className="p-1"><ChevronLeft size={24} /></Link>
          <span className="font-bold text-sm ml-2">{L.title}</span>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <p className="text-gray-500 mb-4">{L.empty}</p>
          <Link to="/product/classic-tee" className="bg-black text-white font-bold px-6 py-3 rounded-xl">
            {t('continue_shopping')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link to="/cart" onClick={handleLeave} className="p-1"><ChevronLeft size={24} /></Link>
        <span className="font-bold tracking-wide text-sm ml-2">{L.title}</span>
      </header>

      {/* Stepper */}
      <div className="px-4 pt-5">
        <div className="flex items-center gap-2">
          {L.steps.map((label, i) => (
            <div key={label} className="flex-1 flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  i < step
                    ? 'bg-brand text-black'
                    : i === step
                      ? 'bg-black text-white'
                      : 'bg-gray-200 text-gray-500'
                }`}
              >
                {i < step ? <Check size={16} /> : i + 1}
              </div>
              <span className="text-[10px] mt-1 text-gray-500 text-center">{label}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-1 mt-2 px-4">
          {L.steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-brand' : 'bg-gray-200'}`}
            />
          ))}
        </div>
      </div>

      {/* Récap total */}
      <div className="mx-4 mt-5 bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">{items.length} article{items.length > 1 ? 's' : ''}</span>
          <span className="text-lg font-bold text-brand">{formatPrice(totalPrice)}</span>
        </div>
      </div>

      {/* STEP 0 – Infos */}
      {step === 0 && (
        <div className="px-4 mt-4 space-y-3">
          {[
            { name: 'name', label: L.name, type: 'text' },
            { name: 'phone', label: L.phone, type: 'tel' },
            { name: 'email', label: L.email, type: 'email' },
            { name: 'city', label: L.city, type: 'text' },
            { name: 'address', label: L.address, type: 'text' },
          ].map((f) => (
            <div key={f.name}>
              <label className="text-sm font-medium">{f.label}</label>
              <input
                required
                name={f.name}
                type={f.type}
                value={form[f.name]}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
          ))}
          <div>
            <label className="text-sm font-medium">{L.notes}</label>
            <textarea
              name="notes"
              rows={2}
              value={form.notes}
              onChange={handleChange}
              className="w-full mt-1 px-4 py-3 rounded-xl bg-white border border-gray-200 resize-none focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
        </div>
      )}

      {/* STEP 1 – Paiement */}
      {step === 1 && (
        <div className="px-4 mt-4">
          <p className="text-sm font-semibold mb-3">{L.method}</p>
          <div className="space-y-2">
            {PAYMENT_METHODS.map((m) => {
              const Icon = m.icon
              return (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition ${
                    method === m.id ? 'border-brand bg-brand/5' : 'border-gray-100 bg-white'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${method === m.id ? 'bg-brand/20' : 'bg-gray-100'}`}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{lang === 'en' ? m.en : m.fr}</p>
                    <p className="text-xs text-gray-500">{m.desc[lang] || m.desc.fr}</p>
                  </div>
                  {method === m.id && <Check size={18} className="ml-auto text-brand" />}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 z-40 flex gap-3">
        {step > 0 && (
          <button
            onClick={() => setStep((s) => s - 1)}
            className="px-5 py-3.5 rounded-xl border font-semibold text-sm"
          >
            {L.back}
          </button>
        )}
        {step === 0 ? (
          <button
            disabled={!canNextInfo}
            onClick={() => setStep(1)}
            className="flex-1 bg-black text-white font-bold py-3.5 rounded-xl disabled:opacity-40"
          >
            {L.next}
          </button>
        ) : (
          <button
            disabled={submitting}
            onClick={handleConfirm}
            className="flex-1 bg-black text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CreditCard size={18} />
                {L.pay}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
