import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChevronLeft, Download, Copy, CheckCircle, Package, Truck, MapPin, Clock } from 'lucide-react'
import { useOrders, STATUS_LABELS, STATUS_FLOW } from '../contexts/OrderContext'
import { useCart } from '../contexts/CartContext'
import { useLang } from '../contexts/LanguageContext'
import CongratsCard from '../components/CongratsCard'
import { useState } from 'react'

export default function OrderPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const isNew = params.get('new') === '1'
  const { getOrder, updateOrderStatus } = useOrders()
  const { reorderFromOrder } = useCart()
  const { lang, t } = useLang()
  const order = getOrder(id)
  const [showCongrats, setShowCongrats] = useState(isNew)
  const [copied, setCopied] = useState(false)

  const labels = STATUS_LABELS[lang] || STATUS_LABELS.fr

  const formatPrice = (price) =>
    new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price)

  const formatDate = (iso) =>
    new Date(iso).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })

  const currentStep = useMemo(() => {
    if (!order) return 0
    const idx = STATUS_FLOW.indexOf(order.status)
    return idx >= 0 ? idx : 0
  }, [order])

  const L = lang === 'en'
    ? {
        title: 'Order tracking',
        notFound: 'Order not found',
        receipt: 'Download receipt',
        instructions: 'Payment instructions',
        ref: 'Reference',
        copy: 'Copy',
        copied: 'Copied!',
        customer: 'Customer',
        items: 'Items',
        total: 'Total',
        history: 'Status history',
        simulate: 'Simulate next status (demo)',
        reorder: 'Order again',
        reorderHint: 'Quantities can still be adjusted in the cart.',
        payment: 'Payment method',
        methods: {
          mobile_money: 'Mobile Money',
          bank_transfer: 'Bank transfer',
          cash_on_delivery: 'Cash on delivery',
        },
        mm: 'Send the exact amount to:',
        bank: 'Transfer to:',
        cod: 'Pay the courier in cash on delivery. Keep your order reference ready.',
        afterPay: 'After payment, your order moves to “Paid” then preparation.',
      }
    : {
        title: 'Suivi de commande',
        notFound: 'Commande introuvable',
        receipt: 'Télécharger le reçu',
        instructions: 'Instructions de paiement',
        ref: 'Référence',
        copy: 'Copier',
        copied: 'Copié !',
        customer: 'Client',
        items: 'Articles',
        total: 'Total',
        history: 'Historique',
        simulate: 'Simuler l’étape suivante (démo)',
        reorder: 'Commander à nouveau',
        reorderHint: 'Vous pourrez encore ajuster les quantités dans le panier.',
        payment: 'Mode de paiement',
        methods: {
          mobile_money: 'Mobile Money',
          bank_transfer: 'Virement bancaire',
          cash_on_delivery: 'Paiement à la livraison',
        },
        mm: 'Envoyez le montant exact au :',
        bank: 'Virer vers :',
        cod: 'Payez le livreur en espèces à la livraison. Gardez votre référence de commande.',
        afterPay: 'Après paiement, la commande passe en « Payée » puis en préparation.',
      }

  const downloadReceipt = () => {
    if (!order) return
    const lines = [
      'ZAMBIA STORE – REÇU / RECEIPT',
      '================================',
      `${L.ref}: ${order.id}`,
      `Date: ${formatDate(order.createdAt)}`,
      `Status: ${labels[order.status]}`,
      '',
      `--- ${L.customer} ---`,
      order.customer?.name,
      order.customer?.phone,
      order.customer?.email,
      `${order.customer?.address}, ${order.customer?.city}`,
      '',
      `--- ${L.items} ---`,
      ...order.items.map(
        (i) =>
          `${i.quantity}x ${i.productName} | ${i.colorName} | ${i.size} | ${formatPrice(i.unitPrice * i.quantity)}`
      ),
      '',
      `${L.total}: ${formatPrice(order.totalPrice)}`,
      `Payment: ${L.methods[order.paymentMethod] || order.paymentMethod}`,
      '',
      'Merci / Thank you – zambia.store',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `receipt-${order.id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyRef = () => {
    if (!order) return
    navigator.clipboard?.writeText(order.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const nextStatus = () => {
    if (!order) return
    const idx = STATUS_FLOW.indexOf(order.status)
    if (idx < 0 || idx >= STATUS_FLOW.length - 1) return
    const next = STATUS_FLOW[idx + 1]
    updateOrderStatus(order.id, next, labels[next])
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
        <p className="text-gray-500 mb-4">{L.notFound}</p>
        <Link to="/" className="text-brand font-semibold">Home</Link>
      </div>
    )
  }

  const pi = order.paymentInstructions

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link to="/" className="p-1"><ChevronLeft size={24} /></Link>
        <span className="font-bold tracking-wide text-sm ml-2">{L.title}</span>
      </header>

      {/* ID + status */}
      <div className="px-4 pt-5">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-400">{L.ref}</p>
              <p className="font-mono font-bold text-sm">{order.id}</p>
            </div>
            <button
              onClick={copyRef}
              className="text-xs flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-100 font-medium"
            >
              {copied ? <CheckCircle size={14} className="text-brand" /> : <Copy size={14} />}
              {copied ? L.copied : L.copy}
            </button>
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black text-white text-xs font-semibold">
            <Clock size={12} />
            {labels[order.status]}
          </div>
        </div>
      </div>

      {/* Timeline suivi */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex justify-between mb-4">
            {STATUS_FLOW.map((s, i) => {
              const done = i <= currentStep
              const icons = [Package, CheckCircle, Package, Truck, MapPin]
              const Icon = icons[i] || Package
              return (
                <div key={s} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center ${
                      done ? 'bg-brand text-black' : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <span className={`text-[9px] mt-1 text-center leading-tight ${done ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>
                    {labels[s]?.split(' ')[0]}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="flex gap-1 px-2">
            {STATUS_FLOW.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full ${i <= currentStep ? 'bg-brand' : 'bg-gray-200'}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Instructions paiement si en attente */}
      {order.status === 'pending_payment' && (
        <div className="px-4 mt-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <p className="font-semibold text-sm mb-2">{L.instructions}</p>
            <p className="text-xs text-gray-600 mb-3">
              {L.payment}: <strong>{L.methods[order.paymentMethod]}</strong>
            </p>

            {order.paymentMethod === 'mobile_money' && (
              <div className="text-sm space-y-1 bg-white rounded-xl p-3">
                <p className="text-xs text-gray-500">{L.mm}</p>
                <p className="font-bold">{pi.mobileMoney.number}</p>
                <p className="text-xs">{pi.mobileMoney.name} · {pi.mobileMoney.operator}</p>
                <p className="text-xs mt-2 text-gray-500">{L.ref}: <span className="font-mono font-bold text-black">{order.id}</span></p>
              </div>
            )}

            {order.paymentMethod === 'bank_transfer' && (
              <div className="text-sm space-y-1 bg-white rounded-xl p-3">
                <p className="text-xs text-gray-500">{L.bank}</p>
                <p className="font-bold">{pi.bank.name}</p>
                <p className="text-xs">{pi.bank.bank}</p>
                <p className="font-mono text-xs">{pi.bank.iban}</p>
                <p className="text-xs mt-2 text-gray-500">{L.ref}: <span className="font-mono font-bold text-black">{order.id}</span></p>
              </div>
            )}

            {order.paymentMethod === 'cash_on_delivery' && (
              <p className="text-sm bg-white rounded-xl p-3">{L.cod}</p>
            )}

            <p className="text-xs text-gray-500 mt-3">{L.afterPay}</p>
          </div>
        </div>
      )}

      {/* Articles + total */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm space-y-3">
          <p className="text-sm font-semibold">{L.items}</p>
          {order.items.map((item, idx) => (
            <div key={idx} className="flex gap-3 text-sm">
              <div
                className="w-12 h-12 rounded-lg flex-shrink-0"
                style={{ backgroundColor: item.colorHex || '#eee' }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{item.productName}</p>
                <p className="text-xs text-gray-500">
                  {item.colorName} · {item.size} · ×{item.quantity}
                </p>
              </div>
              <p className="font-semibold whitespace-nowrap">
                {formatPrice(item.unitPrice * item.quantity)}
              </p>
            </div>
          ))}
          <div className="flex justify-between pt-2 border-t font-bold">
            <span>{L.total}</span>
            <span className="text-brand">{formatPrice(order.totalPrice)}</span>
          </div>
        </div>
      </div>

      {/* Client */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-sm">
          <p className="font-semibold mb-2">{L.customer}</p>
          <p>{order.customer?.name}</p>
          <p className="text-gray-500">{order.customer?.phone}</p>
          <p className="text-gray-500">{order.customer?.email}</p>
          <p className="text-gray-500 mt-1">
            {order.customer?.address}, {order.customer?.city}
          </p>
        </div>
      </div>

      {/* Historique */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <p className="text-sm font-semibold mb-3">{L.history}</p>
          <div className="space-y-2">
            {[...order.statusHistory].reverse().map((h, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-brand mt-1.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">{h.label || labels[h.status]}</p>
                  <p className="text-xs text-gray-400">{formatDate(h.at)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 mt-4 space-y-2">
        <button
          onClick={downloadReceipt}
          className="w-full flex items-center justify-center gap-2 bg-black text-white font-bold py-3.5 rounded-xl"
        >
          <Download size={18} />
          {L.receipt}
        </button>
        {order.status !== 'delivered' && order.status !== 'cancelled' && (
          <button
            type="button"
            onClick={nextStatus}
            className="w-full text-sm text-gray-500 py-2 underline"
          >
            {L.simulate}
          </button>
        )}
        <Link
          to="/cart"
          onClick={() => reorderFromOrder(order.items)}
          className="block w-full mt-1 text-center border border-brand text-brand font-semibold py-3 rounded-xl text-sm active:scale-[0.98] transition"
        >
          {L.reorder}
        </Link>
        <p className="text-[10px] text-gray-400 text-center mt-1.5 px-2">{L.reorderHint}</p>
      </div>

      {showCongrats && (
        <CongratsCard
          motivationId={
            order.motivationId ||
            order.items.find((i) => i.motivationId)?.motivationId ||
            null
          }
          orderSummary={{
            productName:
              order.items.length === 1
                ? order.items[0].productName
                : `${order.items.length} articles`,
            colorName: order.items[0]?.colorName,
            colorHex: order.items[0]?.colorHex,
            size: order.items[0]?.size,
            quantity: order.items.reduce((s, i) => s + (i.quantity || 0), 0),
            total: order.totalPrice,
          }}
          onClose={() => setShowCongrats(false)}
        />
      )}
    </div>
  )
}
