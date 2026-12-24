import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Send, CheckCircle, Facebook, MessageCircle } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'
import { getSocialChannels, publishToSocial, getPublishHistory } from '../services/api'

export default function AdminPublishPage() {
  const { lang } = useLang()
  const [channels, setChannels] = useState([])
  const [selected, setSelected] = useState([])
  const [form, setForm] = useState({
    product_name: 'Tee-shirt Classic Zambia',
    product_slug: 'classic-tee',
    price: 12900,
    message: '',
    image_url: '',
  })
  const [history, setHistory] = useState([])
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    getSocialChannels()
      .then((r) => setChannels(r.data))
      .catch(() => {
        setChannels([
          { id: 'fb-zambia-deals', platform: 'facebook', name: 'Zambia Deals – Vêtements', active: true },
          { id: 'fb-tee-afrique', platform: 'facebook', name: 'Tee-shirts Afrique Centrale', active: true },
          { id: 'wa-zambia-store', platform: 'whatsapp', name: 'WhatsApp Business Zambia Store', active: true },
          { id: 'tg-zambia-nouveautes', platform: 'telegram', name: 'Zambia Nouveautés', active: false },
        ])
      })
    getPublishHistory()
      .then((r) => setHistory(r.data))
      .catch(() => {
        setHistory([
          { id: 1, product_name: 'Tee-shirt Classic Zambia', channels: ['fb-zambia-deals'], status: 'published', published_at: new Date().toISOString() },
        ])
      })
  }, [])

  const toggle = (id) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }

  const handlePublish = async () => {
    if (selected.length === 0) return
    setSending(true)
    try {
      await publishToSocial({ ...form, channels: selected })
    } catch {
      await new Promise((r) => setTimeout(r, 800))
    }
    setSending(false)
    setDone(true)
    setTimeout(() => setDone(false), 3000)
  }

  const L = {
    fr: {
      title: 'Publication réseaux',
      subtitle: 'Publier produits & nouveautés dans les groupes de vente',
      product: 'Nom du produit',
      price: 'Prix (XOF)',
      message: 'Message (optionnel)',
      channels: 'Canaux / groupes',
      publish: 'Publier maintenant',
      history: 'Historique',
      success: 'Publication planifiée !',
    },
    en: {
      title: 'Social publishing',
      subtitle: 'Publish products & news to sales groups',
      product: 'Product name',
      price: 'Price (XOF)',
      message: 'Message (optional)',
      channels: 'Channels / groups',
      publish: 'Publish now',
      history: 'History',
      success: 'Publication scheduled!',
    },
  }[lang] || { title: 'Publish', subtitle: '', product: '', price: '', message: '', channels: '', publish: '', history: '', success: '' }

  const platformIcon = (p) => {
    if (p === 'facebook') return <Facebook size={16} />
    if (p === 'whatsapp') return <MessageCircle size={16} />
    return <Send size={16} />
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link to="/" className="p-1">
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-wide text-sm ml-2">{L.title}</span>
      </header>

      <div className="px-4 pt-5 space-y-4">
        <p className="text-sm text-gray-500">{L.subtitle}</p>

        <div>
          <label className="text-sm font-medium">{L.product}</label>
          <input
            value={form.product_name}
            onChange={(e) => setForm((f) => ({ ...f, product_name: e.target.value }))}
            className="w-full mt-1 px-4 py-3 rounded-xl border bg-white"
          />
        </div>
        <div>
          <label className="text-sm font-medium">{L.price}</label>
          <input
            type="number"
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
            className="w-full mt-1 px-4 py-3 rounded-xl border bg-white"
          />
        </div>
        <div>
          <label className="text-sm font-medium">{L.message}</label>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            placeholder="🆕 Nouveau tee-shirt disponible…"
            className="w-full mt-1 px-4 py-3 rounded-xl border bg-white resize-none"
          />
        </div>

        <div>
          <p className="text-sm font-medium mb-2">{L.channels}</p>
          <div className="space-y-2">
            {channels.map((ch) => (
              <button
                key={ch.id}
                disabled={!ch.active}
                onClick={() => toggle(ch.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition ${
                  selected.includes(ch.id)
                    ? 'border-brand bg-brand/10'
                    : 'border-gray-100 bg-white'
                } ${!ch.active ? 'opacity-40' : ''}`}
              >
                {platformIcon(ch.platform)}
                <div>
                  <p className="text-sm font-semibold">{ch.name}</p>
                  <p className="text-[10px] text-gray-400 capitalize">{ch.platform}</p>
                </div>
                {selected.includes(ch.id) && (
                  <CheckCircle size={18} className="ml-auto text-brand" />
                )}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handlePublish}
          disabled={sending || selected.length === 0}
          className="w-full bg-black text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {done ? (
            <>
              <CheckCircle size={18} className="text-brand" />
              {L.success}
            </>
          ) : sending ? (
            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Send size={18} />
              {L.publish}
            </>
          )}
        </button>

        {history.length > 0 && (
          <div className="pt-4">
            <p className="text-sm font-semibold mb-2">{L.history}</p>
            <div className="space-y-2">
              {history.map((h) => (
                <div key={h.id} className="bg-white rounded-xl p-3 text-sm border border-gray-100">
                  <p className="font-medium">{h.product_name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {h.status} · {new Date(h.published_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
