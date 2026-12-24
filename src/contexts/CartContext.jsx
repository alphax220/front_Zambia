import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'

const CartContext = createContext()

/**
 * Panier persistant + gestion dynamique des quantités.
 *
 * Enjeux métier :
 * - L’utilisateur peut modifier les quantités à tout moment (panier, re-commande)
 *   sans perdre le fil du parcours (options, design, motivation conservés).
 * - Même configuration (produit + options) = fusion de ligne (pas de doublons).
 * - Re-commander depuis une commande passée réinjecte les lignes dans le panier.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('zambia_cart')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('zambia_cart', JSON.stringify(items))
  }, [items])

  /** Clé métier d’une ligne personnalisée */
  const makeKey = useCallback(
    (item) =>
      [
        item.productId,
        item.colorId,
        item.size,
        item.material,
        item.style,
        item.designId || 'none',
      ].join('|'),
    []
  )

  /**
   * Ajoute ou fusionne une ligne.
   * Si la même config existe déjà → on incrémente la quantité (parcours fluide).
   */
  const addItem = useCallback(
    (payload) => {
      const qty = Math.max(1, Number(payload.quantity) || 1)
      setItems((prev) => {
        const key = makeKey(payload)
        const existing = prev.find((i) => makeKey(i) === key)
        if (existing) {
          return prev.map((i) =>
            makeKey(i) === key
              ? {
                  ...i,
                  quantity: i.quantity + qty,
                  // conserve / met à jour motivation si fournie
                  motivationId: payload.motivationId ?? i.motivationId,
                }
              : i
          )
        }
        return [
          ...prev,
          {
            ...payload,
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            quantity: qty,
            addedAt: new Date().toISOString(),
          },
        ]
      })
    },
    [makeKey]
  )

  /**
   * Ajuste la quantité d’une ligne sans quitter le parcours.
   * quantity <= 0 → suppression de la ligne.
   */
  const updateQuantity = useCallback((itemId, quantity) => {
    const q = Number(quantity)
    setItems((prev) => {
      if (!Number.isFinite(q) || q <= 0) {
        return prev.filter((i) => i.id !== itemId)
      }
      const next = Math.min(99, Math.floor(q)) // plafond raisonnable
      return prev.map((i) => (i.id === itemId ? { ...i, quantity: next } : i))
    })
  }, [])

  /** Incrément / décrément d’un cran (UX mobile) */
  const increment = useCallback(
    (itemId) => {
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId ? { ...i, quantity: Math.min(99, i.quantity + 1) } : i
        )
      )
    },
    []
  )

  const decrement = useCallback((itemId) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0)
    )
  }, [])

  const removeItem = useCallback((itemId) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  /**
   * Re-commande : injecte les articles d’une commande passée dans le panier
   * en fusionnant les quantités si la même config existe déjà.
   * Ne vide pas le panier courant → l’utilisateur garde son parcours.
   */
  const reorderFromOrder = useCallback(
    (orderItems) => {
      if (!Array.isArray(orderItems) || !orderItems.length) return
      setItems((prev) => {
        let next = [...prev]
        for (const line of orderItems) {
          const key = makeKey(line)
          const existingIdx = next.findIndex((i) => makeKey(i) === key)
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              quantity: Math.min(
                99,
                next[existingIdx].quantity + (line.quantity || 1)
              ),
            }
          } else {
            next.push({
              ...line,
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              quantity: Math.max(1, line.quantity || 1),
              addedAt: new Date().toISOString(),
            })
          }
        }
        return next
      })
    },
    [makeKey]
  )

  /** Met à jour une option d’une ligne (ex. changer la taille) en recalculant la clé */
  const updateItemOptions = useCallback(
    (itemId, patch) => {
      setItems((prev) => {
        const target = prev.find((i) => i.id === itemId)
        if (!target) return prev
        const updated = { ...target, ...patch }
        const newKey = makeKey(updated)
        // Fusion si une autre ligne a déjà la même config
        const collision = prev.find((i) => i.id !== itemId && makeKey(i) === newKey)
        if (collision) {
          return prev
            .filter((i) => i.id !== itemId)
            .map((i) =>
              i.id === collision.id
                ? { ...i, quantity: i.quantity + updated.quantity }
                : i
            )
        }
        return prev.map((i) => (i.id === itemId ? updated : i))
      })
    },
    [makeKey]
  )

  const totalItems = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  )
  const totalPrice = useMemo(
    () => items.reduce((sum, i) => sum + (i.unitPrice || 0) * i.quantity, 0),
    [items]
  )

  const getLineQuantity = useCallback(
    (payload) => {
      const key = makeKey(payload)
      const found = items.find((i) => makeKey(i) === key)
      return found?.quantity || 0
    },
    [items, makeKey]
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        increment,
        decrement,
        removeItem,
        clearCart,
        reorderFromOrder,
        updateItemOptions,
        getLineQuantity,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
