import { motivations } from '../data/motivations'
import { useLang } from '../contexts/LanguageContext'

/**
 * Formulaire d'étude de consommation
 * Collecte le besoin / motivation d'achat
 */
export default function MotivationForm({ value, onChange }) {
  const { lang, t } = useLang()

  const title =
    lang === 'en'
      ? 'What brings you here today?'
      : 'Qu’est-ce qui vous motive aujourd’hui ?'
  const subtitle =
    lang === 'en'
      ? 'Help us understand your needs — optional but appreciated.'
      : 'Aidez-nous à comprendre vos besoins — optionnel mais apprécié.'

  return (
    <div className="px-4 mt-6">
      <p className="text-sm font-semibold mb-1">{title}</p>
      <p className="text-xs text-gray-500 mb-3">{subtitle}</p>

      <div className="grid grid-cols-2 gap-2.5">
        {motivations.map((m) => {
          const selected = value === m.id
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange(selected ? null : m.id)}
              className={`text-left p-3 rounded-xl border-2 transition ${
                selected
                  ? 'border-brand bg-brand/10'
                  : 'border-gray-100 bg-white hover:border-gray-200'
              }`}
            >
              <span className="text-xl block mb-1">{m.icon}</span>
              <span className="text-sm font-semibold leading-tight block">
                {m.label[lang] || m.label.fr}
              </span>
              <span className="text-[11px] text-gray-500 mt-0.5 block leading-snug">
                {m.description[lang] || m.description.fr}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
