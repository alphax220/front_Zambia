import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProduct, getProductMockups } from '../services/api'
import ProductSimulator from '../components/ProductSimulator'
import DesignLibrary from '../components/DesignLibrary'
import MotivationForm from '../components/MotivationForm'
import PodGallery from '../components/PodGallery'
import TshirtModel3D from '../components/TshirtModel3D'
import PhotoToVideo from '../components/PhotoToVideo'
import {
  ShoppingCart,
  Heart,
  ChevronLeft,
  Minus,
  Plus,
  Check,
  Box,
  Shirt,
  Truck,
  Shield,
  Globe,
  Ruler,
  Star,
} from 'lucide-react'
import { catalogAsValidatedColors, getColorStory } from '../data/colorCatalog'
import { useCart } from '../contexts/CartContext'
import { useLang } from '../contexts/LanguageContext'


class ViewerErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(err) {
    console.warn('Viewer error:', err)
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center text-sm text-gray-500 bg-gray-50 rounded-2xl border">
          Vue 3D indisponible. Revenez en mode Personnaliser.
        </div>
      )
    }
    return this.props.children
  }
}

export default function ProductPage() {
  const { slug } = useParams()
  const { addItem, totalItems } = useCart()
  const { t, lang } = useLang()

  const [product, setProduct] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedMaterial, setSelectedMaterial] = useState(null)
  const [selectedStyle, setSelectedStyle] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [mockups, setMockups] = useState({ front: null, back: null })
  const [selectedDesign, setSelectedDesign] = useState(null)
  const [motivationId, setMotivationId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [viewMode, setViewMode] = useState('2d') // 2d | 3d
  const [liked, setLiked] = useState(false)
  const simCanvasRef = useRef(null)
  const handleCanvasReady = useCallback((c) => { simCanvasRef.current = c }, [])

  useEffect(() => {
    setLoading(true)
    getProduct(slug || 'classic-tee')
      .then((res) => {
        const data = res.data
        setProduct(data)
        if (data.validated_colors?.length) setSelectedColor(data.validated_colors[0])
        if (data.available_sizes?.length)
          setSelectedSize(data.available_sizes[2] || data.available_sizes[0])
        if (data.available_materials?.length) setSelectedMaterial(data.available_materials[0])
        if (data.available_styles?.length) setSelectedStyle(data.available_styles[0])
      })
      .catch(() => {
        const mockProduct = {
          id: 1,
          name: 'Tee-shirt Classic Zambia',
          slug: 'classic-tee',
          description:
            'Tee-shirt en coton premium, coupe droite, idéal pour la personnalisation. Grammage soigné, couleurs exclusives et impression à la demande.',
          base_price: 12900,
          available_sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
          available_materials: ['coton', 'coton bio', 'polyester', 'nylon', 'lin', 'stretch'],
          available_styles: ['col_rond', 'col_v', 'oversize', 'polo'],
          validated_colors: catalogAsValidatedColors(lang),
        }
        setProduct(mockProduct)
        setSelectedColor(mockProduct.validated_colors[0])
        setSelectedSize('M')
        setSelectedMaterial('coton')
        setSelectedStyle('col_rond')
      })
      .finally(() => setLoading(false))
  }, [slug, lang])

  useEffect(() => {
    if (!selectedColor) return
    getProductMockups(slug || 'classic-tee', selectedColor.id)
      .then((res) => setMockups(res.data))
      .catch(() => {
        setMockups({
          front: { base_image: null, print_area: { x: 28, y: 32, width: 44, height: 40 } },
          back: { base_image: null, print_area: { x: 28, y: 32, width: 44, height: 40 } },
        })
      })
  }, [selectedColor, slug])

  const formatPrice = (price) =>
    new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price)

  const grammage =
    selectedMaterial === 'lin'
      ? 150
      : selectedMaterial === 'polyester'
        ? 160
        : selectedStyle === 'oversize'
          ? 200
          : 180

  const handleAddToCart = () => {
    if (!product || !selectedColor || !selectedSize || !selectedMaterial || !selectedStyle) return
    addItem({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      colorId: selectedColor.id,
      colorName: selectedColor.name,
      colorHex: selectedColor.hex_code,
      size: selectedSize,
      material: selectedMaterial,
      style: selectedStyle,
      styleLabel: t(`styles.${selectedStyle}`) || selectedStyle,
      designId: selectedDesign?.id || null,
      designName: selectedDesign?.name || null,
      motivationId: motivationId || null,
      unitPrice: product.base_price,
      quantity,
    })
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 2000)
  }

  if (loading || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const summaryLine = [
    selectedColor?.name,
    selectedSize,
    selectedMaterial && (t(`materials.${selectedMaterial}`) || selectedMaterial),
    selectedStyle && (t(`styles.${selectedStyle}`) || selectedStyle),
  ]
    .filter(Boolean)
    .join(' · ')

  const trustItems = [
    {
      icon: Star,
      label: lang === 'en' ? 'Best market prices' : 'Les meilleurs prix du marché',
    },
    {
      icon: Truck,
      label: lang === 'en' ? 'Free shipping from 50 000 XOF' : 'Livraison gratuite dès 50 000 XOF',
    },
    {
      icon: Globe,
      label: lang === 'en' ? 'Delivery to +20 destinations' : 'Livraison vers +20 destinations',
    },
    {
      icon: Shield,
      label: lang === 'en' ? '100% secure payment' : 'Paiement 100 % sécurisé',
    },
  ]

  /* ───────── Shared option blocks ───────── */
  const ColorPicker = () => (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <p className="text-sm font-semibold text-gray-900">{t('color')}</p>
        <span className="text-xs font-semibold text-gray-700">{selectedColor?.name}</span>
      </div>
      {selectedColor && (
        <p className="text-[11px] text-gray-500 leading-snug mb-2.5">
          {selectedColor.story ||
            getColorStory(selectedColor.hex_code || selectedColor.slug, lang)?.story ||
            (lang === 'en'
              ? 'Commercial name curated by our studio — beyond generic labels.'
              : 'Nom commercial choisi par notre studio — au-delà des appellations génériques.')}
        </p>
      )}
      <div className="flex gap-2.5 flex-wrap">
        {product.validated_colors?.map((color) => (
          <button
            key={color.id}
            onClick={() => setSelectedColor(color)}
            className={`relative w-10 h-10 rounded-full transition-transform ${
              selectedColor?.id === color.id
                ? 'ring-2 ring-offset-2 ring-black scale-110'
                : 'ring-1 ring-gray-200 hover:scale-105'
            }`}
            style={{ backgroundColor: color.hex_code }}
            title={color.name}
            aria-label={color.name}
          >
            {selectedColor?.id === color.id && (
              <Check
                size={14}
                className={`absolute inset-0 m-auto ${
                  ['#F5F5F0', '#F4C430', '#C2B280', '#FFFFFF'].includes(color.hex_code)
                    ? 'text-black'
                    : 'text-white'
                }`}
                strokeWidth={3}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  )

  const SizePicker = () => (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <p className="text-sm font-semibold text-gray-900">{t('size')}</p>
        <button
          type="button"
          className="text-xs font-medium text-gray-500 hover:text-black flex items-center gap-1"
        >
          <Ruler size={12} />
          {lang === 'en' ? 'Size guide' : 'Guide des tailles'}
        </button>
      </div>
      <div className="flex gap-2 flex-wrap">
        {product.available_sizes?.map((size) => (
          <button
            key={size}
            onClick={() => setSelectedSize(size)}
            className={`min-w-[48px] h-11 px-3 rounded-lg text-sm font-semibold transition ${
              selectedSize === size
                ? 'bg-black text-white shadow-sm'
                : 'bg-gray-50 text-gray-800 border border-gray-200 hover:border-gray-400'
            }`}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  )

  const MaterialPicker = () => (
    <div>
      <p className="text-sm font-semibold text-gray-900 mb-2.5">{t('material')}</p>
      <div className="flex gap-2 flex-wrap">
        {product.available_materials?.map((mat) => (
          <button
            key={mat}
            onClick={() => setSelectedMaterial(mat)}
            className={`px-3.5 h-10 rounded-lg text-sm font-medium capitalize transition ${
              selectedMaterial === mat
                ? 'bg-black text-white shadow-sm'
                : 'bg-gray-50 text-gray-800 border border-gray-200 hover:border-gray-400'
            }`}
          >
            {t(`materials.${mat}`) || mat}
          </button>
        ))}
      </div>
    </div>
  )

  const StylePicker = () => (
    <div>
      <p className="text-sm font-semibold text-gray-900 mb-2.5">{t('style')}</p>
      <div className="flex gap-2 flex-wrap">
        {product.available_styles?.map((st) => (
          <button
            key={st}
            onClick={() => setSelectedStyle(st)}
            className={`px-3.5 h-10 rounded-lg text-sm font-medium transition ${
              selectedStyle === st
                ? 'bg-black text-white shadow-sm'
                : 'bg-gray-50 text-gray-800 border border-gray-200 hover:border-gray-400'
            }`}
          >
            {t(`styles.${st}`) || st}
          </button>
        ))}
      </div>
    </div>
  )

  const QuantityPicker = () => (
    <div className="flex items-center justify-between">
      <p className="text-sm font-semibold text-gray-900">{t('quantity')}</p>
      <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-1 py-1 border border-gray-100 relative z-10">
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuantity((q) => Math.max(1, q - 1)) }}
          className="w-10 h-10 rounded-lg bg-white border flex items-center justify-center shadow-sm hover:bg-gray-50 active:scale-95"
          aria-label="-"
        >
          <Minus size={16} />
        </button>
        <span className="text-base font-bold w-7 text-center tabular-nums">{quantity}</span>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuantity((q) => Math.min(99, q + 1)) }}
          className="w-10 h-10 rounded-lg bg-white border flex items-center justify-center shadow-sm hover:bg-gray-50 active:scale-95"
          aria-label="+"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  )

  const ViewToggle = () => (
    <div className="flex bg-gray-100 rounded-xl p-1">
      <button
        onClick={() => setViewMode('2d')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
          viewMode === '2d' ? 'bg-black text-white shadow' : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        <Shirt size={16} />
        {lang === 'en' ? 'Customize' : 'Personnaliser'}
      </button>
      <button
        onClick={() => setViewMode('3d')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
          viewMode === '3d' ? 'bg-black text-white shadow' : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        <Box size={16} />
        3D
      </button>
    </div>
  )

  const VisualArea = () => (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
      {viewMode === '2d' ? (
        <ProductSimulator
          mockupFront={mockups.front}
          mockupBack={mockups.back}
          selectedDesign={selectedDesign}
          colorHex={selectedColor?.hex_code || '#111111'}
          colorName={selectedColor?.name || ''}
          onCanvasReady={handleCanvasReady}
        />
      ) : (
        <ViewerErrorBoundary><TshirtModel3D
          designImage={selectedDesign?.image_path || selectedDesign?.thumbnail_path}
          size={selectedSize || 'M'}
          colorHex={selectedColor?.hex_code || '#111'}
          colorName={selectedColor?.name || ''}
          material={selectedMaterial || 'coton'}
          style={selectedStyle || 'col_rond'}
          grammage={grammage}
        /></ViewerErrorBoundary>
      )}
    </div>
  )

  const AddToCartButton = ({ className = '' }) => (
    <button
      onClick={handleAddToCart}
      className={`w-full bg-black text-white font-bold py-4 rounded-xl active:scale-[0.98] transition flex items-center justify-center gap-2 shadow-lg shadow-black/15 hover:bg-gray-900 ${className}`}
    >
      {addedFeedback ? (
        <>
          <Check size={20} className="text-brand" />
          {t('added_to_cart')}
        </>
      ) : (
        <>
          {t('add_to_cart')}
          <span className="opacity-70 font-normal text-sm">
            · {formatPrice(product.base_price * quantity)}
          </span>
        </>
      )}
    </button>
  )

  return (
    <div className="min-h-screen bg-white">
      {/* ───── Mobile header ───── */}
      <header className="lg:hidden sticky top-0 z-40 bg-black text-white px-4 py-3 flex items-center justify-between">
        <Link to="/" className="p-1 -ml-1" aria-label="Back">
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-[0.2em] text-xs">ZAMBIA</span>
        <Link to="/cart" className="p-1 relative" aria-label={t('cart')}>
          <ShoppingCart size={22} />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand text-black text-[10px] font-bold rounded-full flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </Link>
      </header>

      {/* ───── Desktop header ───── */}
      <header className="hidden lg:block sticky top-0 z-50 bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="font-black text-xl tracking-tight">ZAMBIA</span>
            <span className="text-[10px] font-bold bg-brand text-black px-1.5 py-0.5 rounded leading-none">
              STORE
            </span>
          </Link>

          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link to="/product/classic-tee" className="hover:text-brand transition">
              {lang === 'en' ? 'Shop' : 'Boutique'}
            </Link>
            <Link to="/blog" className="hover:text-brand transition">
              Blog
            </Link>
            <Link to="/orders" className="hover:text-brand transition">
              {lang === 'en' ? 'Orders' : 'Commandes'}
            </Link>
            <Link to="/sav" className="hover:text-brand transition">
              SAV
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative p-1.5 hover:text-brand transition" aria-label={t('cart')}>
              <ShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 bg-brand text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
            <button
              onClick={() => setLiked((l) => !l)}
              className="p-1.5 hover:text-brand transition"
              aria-label="Favorites"
            >
              <Heart size={20} className={liked ? 'fill-brand text-brand' : ''} />
            </button>
          </div>
        </div>
        <div className="h-1 bg-brand" />
      </header>

      {/* ───── Main content ───── */}
      <main className="max-w-7xl mx-auto">
        {/* Desktop: 2-column product layout (Maison du Foot inspired) */}
        <div className="hidden lg:grid lg:grid-cols-2 gap-10 xl:gap-16 px-6 pt-10 pb-16">
          {/* LEFT — Visual gallery / simulator */}
          <div className="space-y-5">
            <ViewToggle />
            {VisualArea()}
            {/* Secondary features under visual on desktop */}
            <div className="pt-4 space-y-6">
              <DesignLibrary selectedDesign={selectedDesign} onSelect={setSelectedDesign} />
              <PodGallery onSelectDesign={setSelectedDesign} />
              <PhotoToVideo
                style={selectedStyle || 'col_rond'}
                size={selectedSize || 'M'}
                material={selectedMaterial || 'coton'}
                colorHex={selectedColor?.hex_code || '#111111'}
                colorName={selectedColor?.name || ''}
                productName={product.name}
                designImage={selectedDesign?.image_path || selectedDesign?.thumbnail_path}
                getCapture={() => simCanvasRef.current}
              />
            </div>
          </div>

          {/* RIGHT — Product info + configurator (sticky) */}
          <div className="lg:sticky lg:top-24 lg:self-start space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-brand mb-2">
                {lang === 'en' ? 'Print · Style · Africa' : 'Impression · Style · Afrique'}
              </p>
              <h1 className="text-3xl xl:text-4xl font-bold tracking-tight text-gray-900 leading-tight">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-2 mt-3">
                <p className="text-3xl font-bold text-gray-900">{formatPrice(product.base_price)}</p>
                <span className="text-sm text-gray-400">XOF</span>
              </div>
              {product.description && (
                <p className="text-sm text-gray-500 mt-3 leading-relaxed max-w-md">
                  {product.description}
                </p>
              )}
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3">
              {trustItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-100"
                >
                  <item.icon size={16} className="text-brand shrink-0 mt-0.5" />
                  <span className="text-xs text-gray-700 leading-snug">{item.label}</span>
                </div>
              ))}
            </div>

            {/* Configurator card */}
            <div className="bg-gray-50 rounded-2xl border border-gray-100 p-5 space-y-5">
              <ColorPicker />
              <SizePicker />
              <MaterialPicker />
              <StylePicker />
              <QuantityPicker />
            </div>

            {/* Motivation */}
            <MotivationForm value={motivationId} onChange={setMotivationId} />

            {/* CTA + favorite */}
            <div className="flex gap-3">
              <button
                onClick={() => setLiked((l) => !l)}
                className={`w-14 h-14 rounded-xl border flex items-center justify-center transition shrink-0 ${
                  liked ? 'border-red-200 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Heart size={22} className={liked ? 'fill-red-500 text-red-500' : ''} />
              </button>
              <AddToCartButton />
            </div>

            <p className="text-xs text-gray-400 text-center">{summaryLine}</p>
          </div>
        </div>

        {/* ───── Mobile layout (stacked) ───── */}
        <div className="lg:hidden pb-40">
          {/* Title + price */}
          <div className="px-4 pt-5 pb-2">
            <h1 className="text-xl font-bold leading-tight tracking-tight">{product.name}</h1>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-bold text-brand">{formatPrice(product.base_price)}</p>
              <span className="text-xs text-gray-400">XOF</span>
            </div>
            {product.description && (
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">{product.description}</p>
            )}
          </div>

          {/* Toggle 2D / 3D */}
          <div className="px-4 mt-2">
            <ViewToggle />
          </div>

          {/* Visual */}
          <div className="px-4 mt-4">
            {VisualArea()}
          </div>

          {/* Options card */}
          <div className="px-4 mt-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-5">
              <ColorPicker />
              <SizePicker />
              <MaterialPicker />
              <StylePicker />
              <QuantityPicker />
            </div>
          </div>

          {/* Motivation */}
          <MotivationForm value={motivationId} onChange={setMotivationId} />

          {/* Designs */}
          <DesignLibrary selectedDesign={selectedDesign} onSelect={setSelectedDesign} />

          {/* POD */}
          <PodGallery onSelectDesign={setSelectedDesign} />

          {/* Photo → vidéo */}
          <PhotoToVideo
            style={selectedStyle || 'col_rond'}
            size={selectedSize || 'M'}
            material={selectedMaterial || 'coton'}
            colorHex={selectedColor?.hex_code || '#111111'}
            colorName={selectedColor?.name || ''}
            productName={product.name}
            designImage={selectedDesign?.image_path || selectedDesign?.thumbnail_path}
            getCapture={() => simCanvasRef.current}
          />

          {/* Fixed CTA mobile */}
          <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-gray-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <p className="text-[11px] text-gray-500 mb-2 truncate text-center">{summaryLine}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setLiked((l) => !l)}
                className={`w-12 h-12 rounded-xl border flex items-center justify-center transition ${
                  liked ? 'border-red-200 bg-red-50' : 'border-gray-200'
                }`}
              >
                <Heart size={20} className={liked ? 'fill-red-500 text-red-500' : ''} />
              </button>
              <AddToCartButton className="flex-1 py-3.5" />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
