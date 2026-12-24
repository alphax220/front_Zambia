import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const OrderContext = createContext()

const STEPS = ['cart', 'info', 'payment', 'confirm']

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zambia_orders') || '[]')
    } catch {
      return []
    }
  })

  // Prospect non converti (retargeting)
  const [abandoned, setAbandoned] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zambia_abandoned') || 'null')
    } catch {
      return null
    }
  })

  useEffect(() => {
    localStorage.setItem('zambia_orders', JSON.stringify(orders))
  }, [orders])

  useEffect(() => {
    if (abandoned) {
      localStorage.setItem('zambia_abandoned', JSON.stringify(abandoned))
    } else {
      localStorage.removeItem('zambia_abandoned')
    }
  }, [abandoned])

  const createOrder = useCallback((payload) => {
    const id = `ZS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    const order = {
      id,
      ...payload,
      status: 'pending_payment', // pending_payment | paid | preparing | shipped | delivered | cancelled
      statusHistory: [
        { status: 'pending_payment', at: new Date().toISOString(), label: 'Commande créée' },
      ],
      createdAt: new Date().toISOString(),
      paymentInstructions: {
        methods: ['mobile_money', 'bank_transfer', 'cash_on_delivery'],
        mobileMoney: {
          operator: 'Airtel / Moov / M-Pesa',
          number: '07 00 00 00 00',
          name: 'Zambia Store',
        },
        bank: {
          bank: 'Banque Atlantique',
          iban: 'CI93 ACCT-000019',
          name: 'ZAMBIA STORE SARL',
        },
        reference: id,
      },
    }
    setOrders((prev) => [order, ...prev])
    setAbandoned(null) // conversion → plus de retargeting
    return order
  }, [])

  const updateOrderStatus = useCallback((orderId, status, label) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o
        return {
          ...o,
          status,
          statusHistory: [
            ...o.statusHistory,
            { status, at: new Date().toISOString(), label: label || status },
          ],
        }
      })
    )
  }, [])

  const markAbandoned = useCallback((cartSnapshot) => {
    if (!cartSnapshot?.items?.length) return
    setAbandoned({
      items: cartSnapshot.items,
      totalPrice: cartSnapshot.totalPrice,
      leftAt: new Date().toISOString(),
      reminded: false,
    })
  }, [])

  const dismissAbandoned = useCallback(() => {
    setAbandoned(null)
  }, [])

  const markReminded = useCallback(() => {
    setAbandoned((a) => (a ? { ...a, reminded: true } : null))
  }, [])

  const getOrder = useCallback(
    (id) => orders.find((o) => o.id === id),
    [orders]
  )

  return (
    <OrderContext.Provider
      value={{
        orders,
        createOrder,
        updateOrderStatus,
        getOrder,
        abandoned,
        markAbandoned,
        dismissAbandoned,
        markReminded,
        STEPS,
      }}
    >
      {children}
    </OrderContext.Provider>
  )
}

export const useOrders = () => useContext(OrderContext)

export const STATUS_LABELS = {
  fr: {
    pending_payment: 'En attente de paiement',
    paid: 'Payée',
    preparing: 'En préparation',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  },
  en: {
    pending_payment: 'Awaiting payment',
    paid: 'Paid',
    preparing: 'Preparing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  },
}

export const STATUS_FLOW = ['pending_payment', 'paid', 'preparing', 'shipped', 'delivered']
