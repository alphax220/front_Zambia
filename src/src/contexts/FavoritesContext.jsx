import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const FavoritesContext = createContext()

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('zambia_favorites')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  // Centres d'intérêt déduits des favoris + choix explicites
  const [interests, setInterests] = useState(() => {
    try {
      const saved = localStorage.getItem('zambia_interests')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('zambia_favorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem('zambia_interests', JSON.stringify(interests))
  }, [interests])

  const isFavorite = useCallback(
    (designId) => favorites.some((f) => f.id === designId),
    [favorites]
  )

  const toggleFavorite = useCallback((design) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === design.id)
      if (exists) {
        return prev.filter((f) => f.id !== design.id)
      }
      // Enrichir intérêts automatiquement
      if (design.category) {
        setInterests((ints) =>
          ints.includes(design.category) ? ints : [...ints, design.category]
        )
      }
      return [
        ...prev,
        {
          id: design.id,
          name: design.name,
          slug: design.slug,
          image_path: design.image_path || design.thumbnail_path,
          category: design.category,
          savedAt: new Date().toISOString(),
        },
      ]
    })
  }, [])

  const addInterest = useCallback((cat) => {
    setInterests((prev) => (prev.includes(cat) ? prev : [...prev, cat]))
  }, [])

  const removeInterest = useCallback((cat) => {
    setInterests((prev) => prev.filter((c) => c !== cat))
  }, [])

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        interests,
        isFavorite,
        toggleFavorite,
        addInterest,
        removeInterest,
        setInterests,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  )
}

export const useFavorites = () => useContext(FavoritesContext)
