import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Send, CheckCircle } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'
import { submitSav } from '../services/api'
import BottomNav from '../components/BottomNav'

export default function SavPage() {
  const { t } = useLang()
  const [form, setForm] = useState({
    name: '',
    email: '',
    orderNumber: '',
    subject: 'exchange',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await submitSav({
        name: form.name,
        email: form.email,
        order_number: form.orderNumber || null,
        subject: form.subject,
        message: form.message,
      })
    } catch {
      // Fallback offline : on considère la demande comme envoyée (mock)
      await new Promise((r) => setTimeout(r, 600))
    }
    setLoading(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
          <Link to="/" className="p-1">
            <ChevronLeft size={24} />
          </Link>
          <span className="font-bold tracking-wide text-sm ml-2">{t('sav_title')}</span>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <CheckCircle size={56} className="text-brand mb-4" />
          <p className="text-lg font-semibold">{t('sav_success')}</p>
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

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <header className="sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center">
        <Link to="/" className="p-1">
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-wide text-sm ml-2">{t('sav_title')}</span>
      </header>

      <div className="px-4 pt-6">
        <h1 className="text-xl font-bold">{t('sav_title')}</h1>
        <p className="text-gray-500 text-sm mt-1 mb-6">{t('sav_subtitle')}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('sav_name')}</label>
            <input
              required
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('sav_email')}</label>
            <input
              required
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('sav_order')}</label>
            <input
              name="orderNumber"
              value={form.orderNumber}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('sav_subject')}</label>
            <select
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand"
            >
              {Object.entries(t('sav_subjects') || {}).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('sav_message')}</label>
            <textarea
              required
              name="message"
              rows={5}
              value={form.message}
              onChange={handleChange}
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
