/**
 * Nomenclature commerciale des couleurs ZAMBIA STORE
 *
 * Principe métier : aller au-delà de « rouge foncé » / « bleu marine ».
 * Chaque teinte a un nom original, une histoire courte et un usage stylistique.
 * Seules les couleurs validées côté admin sont exposées en boutique
 * (voir ProductColor.is_validated + validatedColors).
 */

export const COLOR_CATALOG = [
  {
    id: 1,
    name: { fr: 'Noir Profond', en: 'Deep Black' },
    hex: '#111111',
    slug: 'noir-profond',
    story: {
      fr: 'Un noir absolu, sans reflet gris. Base universelle du vestiaire.',
      en: 'An absolute black, no grey cast. The universal wardrobe base.',
    },
    family: 'neutre',
  },
  {
    id: 2,
    name: { fr: 'Blanc Cassé', en: 'Off-White' },
    hex: '#F5F5F0',
    slug: 'blanc-casse',
    story: {
      fr: 'Ni blanc optique ni ivoire : lumineux sans transparence.',
      en: 'Neither optical white nor ivory: bright without sheerness.',
    },
    family: 'neutre',
  },
  {
    id: 3,
    name: { fr: 'Rouge Turc', en: 'Turkish Red' },
    hex: '#C41E3A',
    slug: 'rouge-turc',
    story: {
      fr: 'Rouge soutenu inspiré des teintures traditionnelles — plus profond qu’un rouge classique.',
      en: 'Saturated red inspired by traditional dyes — deeper than a classic red.',
    },
    family: 'chaud',
  },
  {
    id: 4,
    name: { fr: 'Rouge Vigne', en: 'Vine Red' },
    hex: '#722F37',
    slug: 'rouge-vigne',
    story: {
      fr: 'Teinte vineuse, veloutée, évoquant les cépages du Sud.',
      en: 'Wine-like, velvety shade evocative of southern vineyards.',
    },
    family: 'chaud',
  },
  {
    id: 5,
    name: { fr: 'Bleu Nuit', en: 'Midnight Blue' },
    hex: '#0A1628',
    slug: 'bleu-nuit',
    story: {
      fr: 'Plus profond que le navy : presque noir, avec des reflets bleutés à la lumière.',
      en: 'Deeper than navy: almost black, with blue reflections in the light.',
    },
    family: 'froid',
  },
  {
    id: 6,
    name: { fr: 'Vert Forêt', en: 'Forest Green' },
    hex: '#1B4332',
    slug: 'vert-foret',
    story: {
      fr: 'Vert des sous-bois, loin des verts fluo ou olive trop marqués.',
      en: 'Undergrowth green — far from neon or heavy olive.',
    },
    family: 'froid',
  },
  {
    id: 7,
    name: { fr: 'Jaune Soleil', en: 'Sun Yellow' },
    hex: '#F4C430',
    slug: 'jaune-soleil',
    story: {
      fr: 'Jaune franc et chaud, pensé pour les climats lumineux.',
      en: 'Bold, warm yellow designed for bright climates.',
    },
    family: 'chaud',
  },
  {
    id: 8,
    name: { fr: 'Sable Sahélien', en: 'Sahel Sand' },
    hex: '#C2B280',
    slug: 'sable-sahelien',
    story: {
      fr: 'Beige doré inspiré des paysages du Sahel — plus chaud qu’un beige standard.',
      en: 'Golden beige inspired by Sahel landscapes — warmer than standard beige.',
    },
    family: 'neutre',
  },
  {
    id: 9,
    name: { fr: 'Indigo Kivu', en: 'Kivu Indigo' },
    hex: '#1B3A4B',
    slug: 'indigo-kivu',
    story: {
      fr: 'Indigo profond aux reflets pétrole, évoquant les grands lacs.',
      en: 'Deep indigo with oil-blue reflections, evocative of the great lakes.',
    },
    family: 'froid',
  },
  {
    id: 10,
    name: { fr: 'Terre de Copperbelt', en: 'Copperbelt Earth' },
    hex: '#8B4513',
    slug: 'terre-copperbelt',
    story: {
      fr: 'Brun cuivré, hommage aux sols miniers de la Copperbelt.',
      en: 'Copper-tinged brown, a nod to the Copperbelt soils.',
    },
    family: 'chaud',
  },
]

/** Convertit le catalogue en format API (validated_colors) pour le mock produit */
export function catalogAsValidatedColors(lang = 'fr') {
  return COLOR_CATALOG.map((c) => ({
    id: c.id,
    name: c.name[lang] || c.name.fr,
    hex_code: c.hex,
    slug: c.slug,
    story: c.story[lang] || c.story.fr,
    family: c.family,
  }))
}

export function getColorStory(hexOrSlug, lang = 'fr') {
  const c = COLOR_CATALOG.find(
    (x) => x.hex.toLowerCase() === String(hexOrSlug).toLowerCase() || x.slug === hexOrSlug
  )
  if (!c) return null
  return {
    name: c.name[lang] || c.name.fr,
    story: c.story[lang] || c.story.fr,
    family: c.family,
  }
}
