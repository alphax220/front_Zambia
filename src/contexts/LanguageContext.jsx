import { createContext, useContext, useState, useEffect } from 'react'

const translations = {
  fr: {
    home_title: 'ZAMBIA STORE',
    home_subtitle: 'Personnalise ton tee-shirt en quelques clics',
    see_classic: 'Personnaliser mon tee-shirt',
    color: 'Couleur',
    size: 'Taille',
    material: 'Matière',
    style: 'Style',
    quantity: 'Quantité',
    add_to_cart: 'Ajouter au panier',
    design_library: 'Bibliothèque de designs',
    search_design: 'Rechercher un design...',
    all: 'Tous',
    front: 'Face',
    back: 'Dos',
    cart: 'Panier',
    empty_cart: 'Votre panier est vide',
    total: 'Total',
    checkout: 'Commander',
    continue_shopping: 'Continuer mes achats',
    sav_title: 'Service Après-Vente',
    sav_subtitle: 'Nous sommes là pour vous aider',
    sav_name: 'Nom complet',
    sav_email: 'Email',
    sav_order: 'N° de commande (optionnel)',
    sav_subject: 'Sujet',
    sav_message: 'Votre message',
    sav_send: 'Envoyer ma demande',
    sav_success: 'Votre demande a bien été envoyée. Nous vous répondrons sous 24h.',
    sav_subjects: {
      exchange: 'Échange / Retour',
      defect: 'Produit défectueux',
      sizing: 'Problème de taille',
      tracking: 'Suivi de commande',
      other: 'Autre',
    },
    music: 'Ambiance',
    play: 'Lecture',
    pause: 'Pause',
    next: 'Suivant',
    prev: 'Précédent',
    mute: 'Muet',
    materials: {
      coton: 'Coton',
      'coton bio': 'Coton bio',
      polyester: 'Polyester',
      nylon: 'Nylon',
      lin: 'Lin',
      stretch: 'Stretch',
    },
    styles: {
      col_rond: 'Col rond',
      col_v: 'Col en V',
      oversize: 'Oversize',
      polo: 'Polo',
    },
    added_to_cart: 'Ajouté au panier !',
    update_qty: 'Mettre à jour',
    remove: 'Retirer',
    favorites: 'Favoris',
    language: 'Langue',
    view_3d: 'Vue 3D',
    view_2d: 'Vue 2D',
    grammage: 'Grammage',
    motivation: 'Pourquoi cet achat ?',
    photo_to_video: 'Photo → Vidéo',
    pod_title: 'Print on Demand',
    pod_subtitle: 'Nouveaux designs selon vos goûts',
    order_tracking: 'Suivi de commande',
    download_receipt: 'Télécharger le reçu',
    payment_instructions: 'Instructions de paiement',
  },
  en: {
    home_title: 'ZAMBIA STORE',
    home_subtitle: 'Customize your t-shirt in a few clicks',
    see_classic: 'Customize my t-shirt',
    color: 'Color',
    size: 'Size',
    material: 'Material',
    style: 'Style',
    quantity: 'Quantity',
    add_to_cart: 'Add to cart',
    design_library: 'Design library',
    search_design: 'Search a design...',
    all: 'All',
    front: 'Front',
    back: 'Back',
    cart: 'Cart',
    empty_cart: 'Your cart is empty',
    total: 'Total',
    checkout: 'Checkout',
    continue_shopping: 'Continue shopping',
    sav_title: 'After-Sales Service',
    sav_subtitle: 'We are here to help you',
    sav_name: 'Full name',
    sav_email: 'Email',
    sav_order: 'Order number (optional)',
    sav_subject: 'Subject',
    sav_message: 'Your message',
    sav_send: 'Send my request',
    sav_success: 'Your request has been sent. We will reply within 24h.',
    sav_subjects: {
      exchange: 'Exchange / Return',
      defect: 'Defective product',
      sizing: 'Sizing issue',
      tracking: 'Order tracking',
      other: 'Other',
    },
    music: 'Ambiance',
    play: 'Play',
    pause: 'Pause',
    next: 'Next',
    prev: 'Previous',
    mute: 'Mute',
    materials: {
      coton: 'Cotton',
      'coton bio': 'Organic cotton',
      polyester: 'Polyester',
      nylon: 'Nylon',
      lin: 'Linen',
      stretch: 'Stretch',
    },
    styles: {
      col_rond: 'Crew neck',
      col_v: 'V-neck',
      oversize: 'Oversize',
      polo: 'Polo',
    },
    added_to_cart: 'Added to cart!',
    update_qty: 'Update',
    remove: 'Remove',
    favorites: 'Favorites',
    language: 'Language',
    view_3d: '3D view',
    view_2d: '2D view',
    grammage: 'Fabric weight',
    motivation: 'Why this purchase?',
    photo_to_video: 'Photo → Video',
    pod_title: 'Print on Demand',
    pod_subtitle: 'Fresh designs matched to your taste',
    order_tracking: 'Order tracking',
    download_receipt: 'Download receipt',
    payment_instructions: 'Payment instructions',
  },
}

const LanguageContext = createContext()

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('zambia_lang') || 'fr'
  })

  useEffect(() => {
    localStorage.setItem('zambia_lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  const t = (key) => {
    const keys = key.split('.')
    let value = translations[lang]
    for (const k of keys) {
      value = value?.[k]
    }
    return value ?? key
  }

  const toggleLang = () => setLang((l) => (l === 'fr' ? 'en' : 'fr'))

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLang = () => useContext(LanguageContext)
