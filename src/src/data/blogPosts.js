/**
 * Blog spécialisé – tee-shirts de couleur unique
 * Distinction Classique vs Oversize
 */
export const blogPosts = [
  {
    id: 1,
    slug: 'noir-profond-classic',
    title: { fr: 'Noir Profond – Le classique intemporel', en: 'Deep Black – The timeless classic' },
    excerpt: {
      fr: 'Le noir profond n’est pas seulement une couleur : c’est une base universelle qui sublime chaque silhouette.',
      en: 'Deep black isn’t just a color: it’s a universal base that elevates every silhouette.',
    },
    body: {
      fr: `Le tee-shirt Noir Profond coupe classique reste la pièce la plus polyvalente du vestiaire.
Son grammage intermédiaire (180 g/m²) offre un tombé net sans rigidité.
Idéal pour le quotidien, les looks monochromes ou en couche sous une chemise ouverte.

**Pour qui ?** Ceux qui cherchent une base fiable, élégante et indémodable.
**Avec quoi le porter ?** Jean brut, chino beige, surchemise en laine, sneakers blanches.`,
      en: `The Deep Black classic-cut tee remains the most versatile piece in the wardrobe.
Its mid weight (180 g/m²) gives a clean drape without stiffness.
Perfect for everyday wear, monochrome looks or layering under an open shirt.

**Who is it for?** Anyone looking for a reliable, elegant, timeless base.
**How to wear it?** Raw denim, beige chinos, wool overshirt, white sneakers.`,
    },
    colorName: { fr: 'Noir Profond', en: 'Deep Black' },
    colorHex: '#111111',
    model: 'classic',
    grammage: 180,
    tags: ['classique', 'essentiel', 'noir'],
    publishedAt: '2025-11-12',
    readTime: 3,
    featured: true,
  },
  {
    id: 2,
    slug: 'noir-profond-oversize',
    title: { fr: 'Noir Profond Oversize – Volume & attitude', en: 'Deep Black Oversize – Volume & attitude' },
    excerpt: {
      fr: 'La même profondeur de noir, dans une coupe oversize qui libère le mouvement.',
      en: 'The same depth of black, in an oversize cut that frees movement.',
    },
    body: {
      fr: `La version oversize du Noir Profond allonge la silhouette et apporte une dimension street.
Manches tombantes, épaules larges, longueur légèrement plus longue : parfait pour un style affirmé.
Grammage 200 g/m² pour un tombé plus structuré.

**Pour qui ?** Looks urbains, layering ample, attitude décontractée.
**Avec quoi le porter ?** Cargo, joggers, bottines, casquette structurée.`,
      en: `The oversize Deep Black lengthens the silhouette and brings a street edge.
Dropped sleeves, wide shoulders, slightly longer length: perfect for a strong look.
200 g/m² for a more structured drape.

**Who is it for?** Urban looks, loose layering, relaxed attitude.
**How to wear it?** Cargo pants, joggers, boots, structured cap.`,
    },
    colorName: { fr: 'Noir Profond', en: 'Deep Black' },
    colorHex: '#111111',
    model: 'oversize',
    grammage: 200,
    tags: ['oversize', 'street', 'noir'],
    publishedAt: '2025-11-18',
    readTime: 3,
  },
  {
    id: 3,
    slug: 'rouge-turc-classic',
    title: { fr: 'Rouge Turc – Intensité maîtrisée', en: 'Turkish Red – Controlled intensity' },
    excerpt: {
      fr: 'Un rouge profond, presque bordeaux, qui évoque les teintures traditionnelles.',
      en: 'A deep red, almost burgundy, evocative of traditional dyes.',
    },
    body: {
      fr: `Le Rouge Turc se démarque des rouges classiques. Plus soutenu, moins agressif, il s’accorde facilement avec le noir, le beige et le denim.
En coupe classique (180 g/m²), il devient une pièce signature pour les occasions semi-formelles.

**Pour qui ?** Ceux qui veulent du caractère sans flashy.
**Avec quoi le porter ?** Pantalon noir, veste en denim, mocassins.`,
      en: `Turkish Red stands apart from classic reds. Deeper, less aggressive, it pairs easily with black, beige and denim.
In a classic cut (180 g/m²), it becomes a signature piece for semi-formal occasions.

**Who is it for?** Those who want character without flash.
**How to wear it?** Black trousers, denim jacket, loafers.`,
    },
    colorName: { fr: 'Rouge Turc', en: 'Turkish Red' },
    colorHex: '#C41E3A',
    model: 'classic',
    grammage: 180,
    tags: ['classique', 'rouge', 'signature'],
    publishedAt: '2025-12-01',
    readTime: 4,
    featured: true,
  },
  {
    id: 4,
    slug: 'rouge-vigne-oversize',
    title: { fr: 'Rouge Vigne Oversize – Chaleur automnale', en: 'Vine Red Oversize – Autumn warmth' },
    excerpt: {
      fr: 'Un rouge vineux, velouté, pensé pour les silhouettes amples.',
      en: 'A wine-like, velvety red designed for roomy silhouettes.',
    },
    body: {
      fr: `Inspiré des cépages du Sud, le Rouge Vigne apporte de la chaleur sans être criard.
En oversize (200 g/m²), il crée un contraste intéressant avec des jeans clairs ou un pantalon cargo.

**Pour qui ?** Automne / hiver, looks cosy et affirmés.
**Avec quoi le porter ?** Jean clair, manteau camel, boots.`,
      en: `Inspired by southern vineyards, Vine Red brings warmth without shouting.
In oversize (200 g/m²), it contrasts nicely with light jeans or cargo pants.

**Who is it for?** Autumn / winter, cozy yet bold looks.
**How to wear it?** Light jeans, camel coat, boots.`,
    },
    colorName: { fr: 'Rouge Vigne', en: 'Vine Red' },
    colorHex: '#722F37',
    model: 'oversize',
    grammage: 200,
    tags: ['oversize', 'rouge', 'automne'],
    publishedAt: '2025-12-05',
    readTime: 3,
  },
  {
    id: 5,
    slug: 'bleu-nuit-classic',
    title: { fr: 'Bleu Nuit – Élégance discrète', en: 'Midnight Blue – Quiet elegance' },
    excerpt: {
      fr: 'Plus profond que le navy classique, le Bleu Nuit s’impose comme alternative sophistiquée au noir.',
      en: 'Deeper than classic navy, Midnight Blue is a sophisticated alternative to black.',
    },
    body: {
      fr: `Le Bleu Nuit fonctionne en toutes saisons. Sa teinte presque noire révèle des reflets bleutés à la lumière.
Coupe classique, 180 g/m² : idéal en bureau décontracté ou en week-end urbain.

**Pour qui ?** Alternative au noir, plus de profondeur visuelle.
**Avec quoi le porter ?** Gris, beige, sneakers minimalistes.`,
      en: `Midnight Blue works year-round. Its near-black tone reveals blue reflections in the light.
Classic cut, 180 g/m²: ideal for smart-casual or urban weekends.

**Who is it for?** A black alternative with more visual depth.
**How to wear it?** Grey, beige, minimal sneakers.`,
    },
    colorName: { fr: 'Bleu Nuit', en: 'Midnight Blue' },
    colorHex: '#0A1628',
    model: 'classic',
    grammage: 180,
    tags: ['classique', 'bleu', 'élégant'],
    publishedAt: '2025-12-10',
    readTime: 3,
  },
  {
    id: 6,
    slug: 'vert-foret-oversize',
    title: { fr: 'Vert Forêt Oversize – Nature & volume', en: 'Forest Green Oversize – Nature & volume' },
    excerpt: {
      fr: 'Un vert profond inspiré des sous-bois, dans une coupe généreuse.',
      en: 'A deep green inspired by the undergrowth, in a generous cut.',
    },
    body: {
      fr: `Le Vert Forêt se distingue des verts fluo ou olive trop marqués.
En oversize (200 g/m²), il apporte une touche organique au vestiaire street tout en restant sobre.

**Pour qui ?** Amoureux des teintes terre, street soft.
**Avec quoi le porter ?** Beige, ecru, baskets trail.`,
      en: `Forest Green differs from flashy or heavy olive greens.
In oversize (200 g/m²), it brings an organic touch to streetwear while staying sober.

**Who is it for?** Earth-tone lovers, soft street.
**How to wear it?** Beige, ecru, trail sneakers.`,
    },
    colorName: { fr: 'Vert Forêt', en: 'Forest Green' },
    colorHex: '#1B4332',
    model: 'oversize',
    grammage: 200,
    tags: ['oversize', 'vert', 'nature'],
    publishedAt: '2025-12-15',
    readTime: 4,
  },
  {
    id: 7,
    slug: 'blanc-casse-classic',
    title: { fr: 'Blanc Cassé – Pureté douce', en: 'Off-White – Soft purity' },
    excerpt: {
      fr: 'Ni blanc optique, ni ivoire : le Blanc Cassé évite la transparence tout en restant lumineux.',
      en: 'Neither optical white nor ivory: Off-White avoids sheerness while staying bright.',
    },
    body: {
      fr: `Le Blanc Cassé est la base parfaite pour les looks d’été et les couches.
En coupe classique (180 g/m²), il se porte seul ou sous une veste sans jamais paraître trop rigide.

**Pour qui ?** Essentiel été, layering doux.
**Avec quoi le porter ?** Denim clair, short lin, sandales.`,
      en: `Off-White is the perfect base for summer looks and layering.
In a classic cut (180 g/m²), it works alone or under a jacket without feeling stiff.

**Who is it for?** Summer essential, soft layering.
**How to wear it?** Light denim, linen shorts, sandals.`,
    },
    colorName: { fr: 'Blanc Cassé', en: 'Off-White' },
    colorHex: '#F5F5F0',
    model: 'classic',
    grammage: 180,
    tags: ['classique', 'blanc', 'essentiel'],
    publishedAt: '2025-12-18',
    readTime: 3,
  },
  {
    id: 8,
    slug: 'sable-sahelien-oversize',
    title: { fr: 'Sable Sahélien Oversize – Terre & lumière', en: 'Sahel Sand Oversize – Earth & light' },
    excerpt: {
      fr: 'Une teinte chaude inspirée des paysages du Sahel, pensée pour les volumes amples.',
      en: 'A warm shade inspired by Sahel landscapes, designed for roomy volumes.',
    },
    body: {
      fr: `Le Sable Sahélien se distingue des beiges standards par sa nuance légèrement dorée.
En oversize (200 g/m²), il crée des silhouettes fluides et solaires, idéales pour les climats chauds.

**Pour qui ?** Été, voyage, tons chauds.
**Avec quoi le porter ?** Blanc, terracotta, sandales cuir.`,
      en: `Sahel Sand differs from standard beiges with a slightly golden undertone.
In oversize (200 g/m²), it creates fluid, sunny silhouettes ideal for warm climates.

**Who is it for?** Summer, travel, warm tones.
**How to wear it?** White, terracotta, leather sandals.`,
    },
    colorName: { fr: 'Sable Sahélien', en: 'Sahel Sand' },
    colorHex: '#C2B280',
    model: 'oversize',
    grammage: 200,
    tags: ['oversize', 'beige', 'été'],
    publishedAt: '2025-12-20',
    readTime: 3,
    featured: true,
  },
]

export const getPostBySlug = (slug) => blogPosts.find((p) => p.slug === slug)

export const getPostsByModel = (model) =>
  model === 'all' ? blogPosts : blogPosts.filter((p) => p.model === model)

export const getPostsByColor = (hex) =>
  blogPosts.filter((p) => p.colorHex.toLowerCase() === hex.toLowerCase())

export const uniqueColors = () => {
  const map = new Map()
  blogPosts.forEach((p) => {
    if (!map.has(p.colorHex)) {
      map.set(p.colorHex, p.colorName)
    }
  })
  return [...map.entries()].map(([hex, name]) => ({ hex, name }))
}

export const getLocalized = (field, lang) => {
  if (!field) return ''
  if (typeof field === 'string') return field
  return field[lang] || field.fr || ''
}
