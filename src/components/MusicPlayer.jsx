import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Music,
  ListMusic,
  ChevronDown,
} from 'lucide-react'
import { useLang } from '../contexts/LanguageContext'

/**
 * Ambiance musicale ZAMBIA STORE
 * — Sélection curatée (Afrobeats / chill / ambient) pour accompagner la navigation
 * — Lecteur flottant non bloquant, volume mémorisé, playlist visible
 * — Pistes de démo royalty-free (à remplacer par un catalogue hébergé en prod)
 *
 * Enjeu métier : prolonger le temps de session et l’émotion liée à l’achat
 * (expérience magasin → expérience digitale).
 */
const PLAYLIST = [
  {
    id: 1,
    title: { fr: 'Lusaka Sunset', en: 'Lusaka Sunset' },
    artist: 'Zambia Ambient',
    mood: { fr: 'Chill', en: 'Chill' },
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 2,
    title: { fr: 'Copperbelt Groove', en: 'Copperbelt Groove' },
    artist: 'Zambia Ambient',
    mood: { fr: 'Afro soft', en: 'Soft afro' },
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 3,
    title: { fr: 'Zambezi Flow', en: 'Zambezi Flow' },
    artist: 'Zambia Ambient',
    mood: { fr: 'Focus', en: 'Focus' },
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
  {
    id: 4,
    title: { fr: 'Sable & Coton', en: 'Sand & Cotton' },
    artist: 'Zambia Ambient',
    mood: { fr: 'Minimal', en: 'Minimal' },
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  },
  {
    id: 5,
    title: { fr: 'Night Market', en: 'Night Market' },
    artist: 'Zambia Ambient',
    mood: { fr: 'Urban', en: 'Urban' },
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
  },
]

function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function MusicPlayer() {
  const { t, lang } = useLang()
  const audioRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [showList, setShowList] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(() => {
    const v = localStorage.getItem('zambia_music_vol')
    return v != null ? Number(v) : 0.55
  })
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const current = PLAYLIST[currentIndex]
  const title = current.title[lang] || current.title.fr
  const mood = current.mood[lang] || current.mood.fr

  const playIndex = useCallback(
    (index) => {
      setCurrentIndex(index)
      setIsPlaying(true)
    },
    []
  )

  const next = useCallback(() => {
    setCurrentIndex((i) => (i + 1) % PLAYLIST.length)
    setIsPlaying(true)
  }, [])

  const prev = useCallback(() => {
    setCurrentIndex((i) => (i - 1 + PLAYLIST.length) % PLAYLIST.length)
    setIsPlaying(true)
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100)
        setCurrentTime(audio.currentTime)
        setDuration(audio.duration)
      }
    }
    const onEnded = () => next()
    const onLoaded = () => setDuration(audio.duration || 0)

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('loadedmetadata', onLoaded)
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('loadedmetadata', onLoaded)
    }
  }, [next])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = muted ? 0 : volume
    localStorage.setItem('zambia_music_vol', String(volume))
  }, [volume, muted])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const wasPlaying = isPlaying
    const onError = () => {
      // Piste inaccessible → passer à la suivante sans bloquer l’UI
      setIsPlaying(false)
      setTimeout(() => next(), 400)
    }
    audio.addEventListener('error', onError)
    audio.src = current.src
    audio.load()
    if (wasPlaying) {
      audio.play().catch(() => setIsPlaying(false))
    }
    return () => audio.removeEventListener('error', onError)
  }, [currentIndex]) // eslint-disable-line react-hooks/exhaustive-deps

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false))
    }
  }

  const seek = (e) => {
    const audio = audioRef.current
    if (!audio || !audio.duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    audio.currentTime = ratio * audio.duration
    setProgress(ratio * 100)
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio) return
    const nextMuted = !muted
    audio.muted = nextMuted
    setMuted(nextMuted)
  }

  return (
    <>
      <audio ref={audioRef} preload="metadata" />

      {/* FAB — au-dessus de la bottom nav mobile, coin bas-droit sur desktop */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className={`fixed bottom-24 lg:bottom-6 right-4 z-50 w-12 h-12 rounded-full shadow-lg flex items-center justify-center active:scale-95 transition ${
          isPlaying ? 'bg-brand text-black' : 'bg-black text-brand'
        }`}
        aria-label={t('music')}
        aria-expanded={isOpen}
      >
        <Music size={20} className={isPlaying ? 'animate-pulse' : ''} />
      </button>

      {/* Panel */}
      {isOpen && (
        <div
          className="fixed bottom-40 right-4 z-50 w-[min(100vw-2rem,20rem)] bg-zinc-950 text-white rounded-2xl shadow-2xl border border-white/10 overflow-hidden"
          role="dialog"
          aria-label={t('music')}
        >
          <div className="px-4 pt-3 pb-2 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-brand uppercase tracking-wider">
                {t('music')}
              </p>
              <p className="text-[10px] text-gray-500">
                {lang === 'en' ? 'Browse with sound on' : 'Naviguez en musique'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg"
              aria-label="Close"
            >
              <ChevronDown size={18} />
            </button>
          </div>

          <div className="px-4 pb-3">
            <p className="font-semibold text-sm truncate">{title}</p>
            <p className="text-xs text-gray-400 flex items-center gap-1.5">
              {current.artist}
              <span className="w-1 h-1 rounded-full bg-gray-600" />
              <span className="text-brand/90">{mood}</span>
            </p>

            {/* Seek */}
            <button
              type="button"
              className="w-full h-1.5 bg-zinc-800 rounded-full mt-3 mb-1 overflow-hidden cursor-pointer relative group"
              onClick={seek}
              aria-label="Seek"
            >
              <div
                className="h-full bg-brand transition-all duration-150 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </button>
            <div className="flex justify-between text-[10px] text-gray-500 tabular-nums mb-3">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowList((s) => !s)}
                className={`p-2 rounded-lg transition ${
                  showList ? 'bg-white/10 text-brand' : 'text-gray-400 hover:text-white'
                }`}
                title={lang === 'en' ? 'Playlist' : 'Playlist'}
                aria-pressed={showList}
              >
                <ListMusic size={18} />
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={prev}
                  className="p-2 text-gray-300 hover:text-white"
                  title={t('prev')}
                >
                  <SkipBack size={18} />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-11 h-11 rounded-full bg-brand text-black flex items-center justify-center shadow-md shadow-brand/20 active:scale-95 transition"
                  title={isPlaying ? t('pause') : t('play')}
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="p-2 text-gray-300 hover:text-white"
                  title={t('next')}
                >
                  <SkipForward size={18} />
                </button>
              </div>

              <button
                type="button"
                onClick={toggleMute}
                className="p-2 text-gray-400 hover:text-white"
                title={t('mute')}
              >
                {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-2 mt-3">
              <Volume2 size={12} className="text-gray-500 flex-shrink-0" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  setVolume(v)
                  if (v > 0 && muted) setMuted(false)
                }}
                className="w-full h-1 accent-brand cursor-pointer"
                aria-label="Volume"
              />
            </div>
          </div>

          {/* Playlist */}
          {showList && (
            <ul className="border-t border-white/10 max-h-44 overflow-y-auto">
              {PLAYLIST.map((track, i) => {
                const active = i === currentIndex
                return (
                  <li key={track.id}>
                    <button
                      type="button"
                      onClick={() => playIndex(i)}
                      className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition ${
                        active ? 'bg-brand/10' : 'hover:bg-white/5'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                          active ? 'bg-brand text-black' : 'bg-zinc-800 text-gray-400'
                        }`}
                      >
                        {active && isPlaying ? '♪' : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-xs font-medium truncate ${active ? 'text-brand' : ''}`}>
                          {track.title[lang] || track.title.fr}
                        </span>
                        <span className="block text-[10px] text-gray-500 truncate">
                          {track.mood[lang] || track.mood.fr}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </>
  )
}
