// Ajoutez une ligne pour créer une matière ou une couleur.
// repeat : nombre de répétitions de la texture (plus grand = maille plus fine)
export const MATERIALS = {
  coton: { label: 'Coton', roughness: 0.85, sheen: 0.2, normal: 0.8, repeat: 6 },
  'coton bio': { label: 'Coton bio', roughness: 0.9, sheen: 0.15, normal: 1, repeat: 5 },
  polyester: { label: 'Polyester', roughness: 0.45, sheen: 0.6, normal: 0.4, repeat: 9 },
  nylon: { label: 'Nylon', roughness: 0.32, sheen: 0.5, normal: 0.25, repeat: 10 },
  lin: { label: 'Lin', roughness: 0.95, sheen: 0.05, normal: 1.6, repeat: 4 },
  stretch: { label: 'Stretch', roughness: 0.55, sheen: 0.4, normal: 0.6, repeat: 8 },
}

export const COLORS = ['#ffffff', '#111111', '#9ca3af', '#c62828', '#1e40af', '#15803d', '#f2b705']
