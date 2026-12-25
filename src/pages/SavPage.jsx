import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Send, CheckCircle, AlertCircle } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'
import { submitSav } from '../services/api'
import BottomNav from '../components/BottomNav'

const TICKET_KEY = 'zambia_sav_tickets'

function saveTicketLocal(ticket) {
  try {
    const prev = JSON.parse(localStorage.getItem(TICKET_KEY) || '[]')
    localStorage.setItem(TICKET_KEY, JSON.stringify([ticket, ...prev].slice(0, 50)))
  } catch {
    /* ignore quota */
  }
}

export default function SavPage() {
  const { t, lang } = useLang()
  const [form, setForm] = useState({
    name: '',
    email: '',
    orderNumber: '',
    subject: 'exchange',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ticketId, setTicketId] = useState(null)

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const validate = () => {
    if (!form.name.trim() || form.name.trim().length < 2) {
      return lang === 'en' ? 'Please enter your full name.' : 'Veuillez indiquer votre nom complet.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return lang === 'en' ? 'Please enter a valid email.' : 'Veuillez indiquer un email valide.'
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      return lang === 'en'
        ? 'Message must be at least 10 characters.'
        : 'Le message doit contenir au moins 10 caractères.'
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError('')

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      order_number: form.orderNumber.trim() || null,
      subject: form.subject,
      message: form.message.trim(),
    }

    const localId = `SAV-${Date.now().toString(36).toUpperCase()}`
    let onlineOk = false

    try {
      const res = await submitSav(payload)
      onlineOk = true
      setTicketId(res.data?.id || res.data?.ticket_id || localId)
    } catch {
      // Offline / API down → ticket local, expérience continue
      setTicketId(localId)
    }

    saveTicketLocal({
      id: localId,
      ...payload,
      status: onlineOk ? 'sent' : 'queued_offline',
      createdAt: new Date().toISOString(),
    })

    setLoading(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
          <Link to="/" className="p-1" aria-label="Back">
            <ChevronLeft size={24} />
          </Link>
          <span className="font-bold tracking-wide text-sm ml-2">{t('sav_title')}</span>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <CheckCircle size={56} className="text-brand mb-4" />
          <p className="text-lg font-semibold">{t('sav_success')}</p>
          {ticketId && (
            <p className="mt-3 text-xs text-gray-500 font-mono bg-gray-100 px-3 py-1.5 rounded-full">
              {lang === 'en' ? 'Ref' : 'Réf'} · {ticketId}
            </p>
          )}
          <p className="mt-4 text-sm text-gray-500 max-w-xs">
            {lang === 'en'
              ? 'We typically reply within 24 hours on business days.'
              : 'Nous répondons généralement sous 24 h les jours ouvrés.'}
          </p>
          <Link
            to="/"
            className="mt-8 bg-black text-white font-bold px-8 py-3 rounded-xl"
          >
            {t('continue_shopping')}
          </Link>
        </div>
        <BottomNav />
      </div>
    )
  }

  const subjects = t('sav_subjects') || {}

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link to="/" className="p-1" aria-label="Back">
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-wide text-sm ml-2">{t('sav_title')}</span>
      </header>

      <div className="px-4 pt-6 max-w-lg mx-auto">
        <h1 className="text-xl font-bold">{t('sav_title')}</h1>
        <p className="text-gray-500 text-sm mt-1 mb-6">{t('sav_subtitle')}</p>

        {error && (
          <div className="mb-4 flex items-start gap-2 bg-red-50 text-red-700 text-sm rounded-xl px-3 py-2.5 border border-red-100">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sav-name">
              {t('sav_name')}
            </label>
            <input
              id="sav-name"
              required
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sav-email">
              {t('sav_email')}
            </label>
            <input
              id="sav-email"
              required
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sav-order">
              {t('sav_order')}
            </label>
            <input
              id="sav-order"
              name="orderNumber"
              value={form.orderNumber}
              onChange={handleChange}
              placeholder="ZS-…"
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sav-subject">
              {t('sav_subject')}
            </label>
            <select
              id="sav-subject"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
            >
              {Object.entries(subjects).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sav-message">
              {t('sav_message')}
            </label>
            <textarea
              id="sav-message"
              required
              name="message"
              rows={5}
              value={form.message}
              onChange={handleChange}
              minLength={10}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Send size={18} />
                {t('sav_send')}
              </>
            )}
          </button>
        </form>
      </div>
      <BottomNav />
    </div>
  )
}
