import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProduct, getProductMockups } from '../services/api'
import ProductSimulator from '../components/ProductSimulator'
import DesignLibrary from '../components/DesignLibrary'
import MotivationForm from '../components/MotivationForm'
import PodGallery from '../components/PodGallery'
import Viewer3D from '../components/Viewer3D'
import PhotoToVideo from '../components/PhotoToVideo'
import { ShoppingCart, Heart, ChevronLeft, Minus, Plus, Check, Box, Shirt } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { useLang } from '../contexts/LanguageContext'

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
  const [simCanvas, setSimCanvas] = useState(null)

  useEffect(() => {
    setLoading(true)
    getProduct(slug || 'classic-tee')
      .then((res) => {
        const data = res.data
        setProduct(data)
        if (data.validated_colors?.length) setSelectedColor(data.validated_colors[0])
        if (data.available_sizes?.length) setSelectedSize(data.available_sizes[2] || data.available_sizes[0])
        if (data.available_materials?.length) setSelectedMaterial(data.available_materials[0])
        if (data.available_styles?.length) setSelectedStyle(data.available_styles[0])
      })
      .catch(() => {
        const mockProduct = {
          id: 1,
          name: 'Tee-shirt Classic Zambia',
          slug: 'classic-tee',
          description:
            'Tee-shirt en coton premium, coupe droite, idéal pour la personnalisation.',
          base_price: 12900,
          available_sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
          available_materials: ['coton', 'coton bio', 'polyester', 'lin', 'stretch'],
          available_styles: ['col_rond', 'col_v', 'oversize', 'polo'],
          validated_colors: [
            { id: 1, name: 'Noir Profond', hex_code: '#111111', slug: 'noir-profond' },
            { id: 2, name: 'Blanc Cassé', hex_code: '#F5F5F0', slug: 'blanc-casse' },
            { id: 3, name: 'Rouge Turc', hex_code: '#C41E3A', slug: 'rouge-turc' },
            { id: 4, name: 'Bleu Nuit', hex_code: '#0A1628', slug: 'bleu-nuit' },
            { id: 5, name: 'Vert Forêt', hex_code: '#1B4332', slug: 'vert-foret' },
            { id: 6, name: 'Jaune Soleil', hex_code: '#F4C430', slug: 'jaune-soleil' },
            { id: 7, name: 'Rouge Vigne', hex_code: '#722F37', slug: 'rouge-vigne' },
            { id: 8, name: 'Sable Sahélien', hex_code: '#C2B280', slug: 'sable-sahelien' },
          ],
        }
        setProduct(mockProduct)
        setSelectedColor(mockProduct.validated_colors[0])
        setSelectedSize('M')
        setSelectedMaterial('coton')
        setSelectedStyle('col_rond')
      })
      .finally(() => setLoading(false))
  }, [slug])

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
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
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

  return (
    <div className="min-h-screen bg-[#f4f4f5] pb-32">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/95 backdrop-blur text-white px-4 py-3 flex items-center justify-between">
        <Link to="/" className="p-1 -ml-1">
          <ChevronLeft size={24} />
        </Link>
        <span className="font-bold tracking-widest text-xs">ZAMBIA</span>
        <Link to="/cart" className="p-1 relative">
          <ShoppingCart size={22} />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand text-black text-[10px] font-bold rounded-full flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </Link>
      </header>

      {/* Titre + prix */}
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
        <div className="flex bg-white rounded-xl p-1 shadow-sm border border-gray-100">
          <button
            onClick={() => setViewMode('2d')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
              viewMode === '2d' ? 'bg-black text-white shadow' : 'text-gray-600'
            }`}
          >
            <Shirt size={16} />
            {lang === 'en' ? 'Customize' : 'Personnaliser'}
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
              viewMode === '3d' ? 'bg-black text-white shadow' : 'text-gray-600'
            }`}
          >
            <Box size={16} />
            3D
          </button>
        </div>
      </div>

      {/* Zone visuelle */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-3">
          {viewMode === '2d' ? (
            <ProductSimulator
              mockupFront={mockups.front}
              mockupBack={mockups.back}
              selectedDesign={selectedDesign}
              colorHex={selectedColor?.hex_code || '#111111'}
              colorName={selectedColor?.name || ''}
              onCanvasReady={setSimCanvas}
            />
          ) : (
            <Viewer3D
              colorHex={selectedColor?.hex_code || '#111'}
              colorName={selectedColor?.name || ''}
              material={selectedMaterial || 'coton'}
              style={selectedStyle || 'col_rond'}
              grammage={grammage}
            />
          )}
        </div>
      </div>

      {/* Options – carte unique */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-5">
          {/* Couleurs */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-sm font-semibold">{t('color')}</p>
              <span className="text-xs text-gray-500 font-medium">{selectedColor?.name}</span>
            </div>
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
                        ['#F5F5F0', '#F4C430', '#C2B280'].includes(color.hex_code)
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

          {/* Taille */}
          <div>
            <p className="text-sm font-semibold mb-2.5">{t('size')}</p>
            <div className="flex gap-2 flex-wrap">
              {product.available_sizes?.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[44px] h-11 px-3 rounded-xl text-sm font-semibold transition ${
                    selectedSize === size
                      ? 'bg-black text-white shadow-sm'
                      : 'bg-gray-50 text-gray-800 border border-gray-150 hover:border-gray-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Matière */}
          <div>
            <p className="text-sm font-semibold mb-2.5">{t('material')}</p>
            <div className="flex gap-2 flex-wrap">
              {product.available_materials?.map((mat) => (
                <button
                  key={mat}
                  onClick={() => setSelectedMaterial(mat)}
                  className={`px-3.5 h-10 rounded-xl text-sm font-medium capitalize transition ${
                    selectedMaterial === mat
                      ? 'bg-black text-white shadow-sm'
                      : 'bg-gray-50 text-gray-800 border border-gray-150'
                  }`}
                >
                  {t(`materials.${mat}`) || mat}
                </button>
              ))}
            </div>
          </div>

          {/* Style */}
          <div>
            <p className="text-sm font-semibold mb-2.5">{t('style')}</p>
            <div className="flex gap-2 flex-wrap">
              {product.available_styles?.map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStyle(st)}
                  className={`px-3.5 h-10 rounded-xl text-sm font-medium transition ${
                    selectedStyle === st
                      ? 'bg-black text-white shadow-sm'
                      : 'bg-gray-50 text-gray-800 border border-gray-150'
                  }`}
                >
                  {t(`styles.${st}`) || st}
                </button>
              ))}
            </div>
          </div>

          {/* Quantité */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{t('quantity')}</p>
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-1 py-1 border border-gray-100">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-lg bg-white border flex items-center justify-center shadow-sm"
              >
                <Minus size={16} />
              </button>
              <span className="text-base font-bold w-7 text-center tabular-nums">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                className="w-9 h-9 rounded-lg bg-white border flex items-center justify-center shadow-sm"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Motivation */}
      <MotivationForm value={motivationId} onChange={setMotivationId} />

      {/* Designs classiques */}
      <DesignLibrary selectedDesign={selectedDesign} onSelect={setSelectedDesign} />

      {/* POD */}
      <PodGallery onSelectDesign={setSelectedDesign} />

      {/* Photo → vidéo animée brandée */}
      <PhotoToVideo
        colorHex={selectedColor?.hex_code || '#111111'}
        colorName={selectedColor?.name || ''}
        productName={product.name}
        designImage={selectedDesign?.image_path || selectedDesign?.thumbnail_path}
        getCapture={() => simCanvas}
      />

      {/* CTA fixe */}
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
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-black text-white font-bold py-3.5 rounded-xl active:scale-[0.98] transition flex items-center justify-center gap-2 shadow-lg shadow-black/10"
          >
            {addedFeedback ? (
              <>
                <Check size={20} className="text-brand" />
                {t('added_to_cart')}
              </>
            ) : (
              <>
                {t('add_to_cart')}
                <span className="opacity-70 font-normal text-sm">· {formatPrice(product.base_price * quantity)}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
