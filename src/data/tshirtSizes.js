// Échelle de chaque taille par rapport au M. À ajuster avec votre guide des tailles.
export const SIZE_SCALES = {
  XS: 0.86, S: 0.93, M: 1, L: 1.07, XL: 1.14, XXL: 1.21, XXXL: 1.28,
  '2XL': 1.21, '3XL': 1.28,
}
export const sizeScale = (size) => SIZE_SCALES[String(size || 'M').toUpperCase()] || 1
// Ramène la plus grande taille à 0,95 pour qu'elle ne sorte pas du cadre
export const fitScale = (size) => (sizeScale(size) / SIZE_SCALES.XXXL) * 0.95
