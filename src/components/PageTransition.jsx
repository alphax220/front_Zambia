import { useLocation } from 'react-router-dom'
import { useEffect } from 'react'

/**
 * Applique une animation d'entrée à chaque changement de route.
 * Léger fade + slide, cohérent avec le design Zambia.
 */
export default function PageTransition({ children }) {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [location.pathname])

  return (
    <div className="page-transition page-transition--in" key={location.pathname}>
      {children}
    </div>
  )
}
