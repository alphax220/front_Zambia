import { useState, useRef, useEffect } from 'react'
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'

/**
 * Ambiance musicale – playlist légère, contrôle flottant
 * Utilise des pistes libres (royalty-free) en placeholder
 */
const PLAYLIST = [
  {
    id: 1,
    title: 'Chill Groove',
    artist: 'Zambia Ambient',
    // Pistes publiques de démo (remplacer par vos fichiers hébergés)
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 2,
    title: 'Soft Waves',
    artist: 'Zambia Ambient',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 3,
    title: 'Urban Flow',
    artist: 'Zambia Ambient',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
]

export default function MusicPlayer() {
  const { t } = useLang()
  const audioRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0)

  const current = PLAYLIST[currentIndex]

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100)
      }
    }
    const onEnded = () => next()

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('ended', onEnded)
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('ended', onEnded)
    }
  }, [currentIndex])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.src = current.src
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false))
    }
  }, [currentIndex])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => {})
    }
  }

  const next = () => {
    setCurrentIndex((i) => (i + 1) % PLAYLIST.length)
    setIsPlaying(true)
  }

  const prev = () => {
    setCurrentIndex((i) => (i - 1 + PLAYLIST.length) % PLAYLIST.length)
    setIsPlaying(true)
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = !muted
    setMuted(!muted)
  }

  return (
    <>
      <audio ref={audioRef} preload="none" />

      {/* Bouton flottant */}
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="fixed bottom-24 right-4 z-50 w-12 h-12 rounded-full bg-black text-brand shadow-lg flex items-center justify-center active:scale-95 transition"
        aria-label={t('music')}
      >
        <Music size={20} className={isPlaying ? 'animate-pulse' : ''} />
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="fixed bottom-40 right-4 z-50 w-72 bg-black text-white rounded-2xl shadow-2xl p-4 animate-in fade-in">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-brand uppercase tracking-wider">
              {t('music')}
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 text-sm"
            >
              ✕
            </button>
          </div>

          <p className="font-semibold text-sm truncate">{current.title}</p>
          <p className="text-xs text-gray-400 mb-3">{current.artist}</p>

          {/* Progress bar */}
          <div className="h-1 bg-gray-700 rounded-full mb-4 overflow-hidden">
            <div
              className="h-full bg-brand transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-center gap-4">
            <button onClick={prev} className="p-2 text-gray-300 hover:text-white" title={t('prev')}>
              <SkipBack size={18} />
            </button>
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-brand text-black flex items-center justify-center"
              title={isPlaying ? t('pause') : t('play')}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
            </button>
            <button onClick={next} className="p-2 text-gray-300 hover:text-white" title={t('next')}>
              <SkipForward size={18} />
            </button>
            <button onClick={toggleMute} className="p-2 text-gray-300 hover:text-white" title={t('mute')}>
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
