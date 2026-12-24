import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const CartContext = createContext()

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

  /**
   * Clé unique pour un item personnalisé
   * (même produit + même options = même ligne)
   */
  const makeKey = (item) =>
    [
      item.productId,
      item.colorId,
      item.size,
      item.material,
      item.style,
      item.designId || 'none',
    ].join('|')

  const addItem = useCallback((payload) => {
    setItems((prev) => {
      const key = makeKey(payload)
      const existing = prev.find((i) => makeKey(i) === key)
      if (existing) {
        return prev.map((i) =>
          makeKey(i) === key
            ? { ...i, quantity: i.quantity + (payload.quantity || 1) }
            : i
        )
      }
      return [
        ...prev,
        {
          ...payload,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          quantity: payload.quantity || 1,
          addedAt: new Date().toISOString(),
        },
      ]
    })
  }, [])

  const updateQuantity = useCallback((itemId, quantity) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.id !== itemId)
      }
      return prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
    })
  }, [])

  const removeItem = useCallback((itemId) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)
  const totalPrice = items.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
