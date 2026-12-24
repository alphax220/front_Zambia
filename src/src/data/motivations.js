/**
 * Motivations / besoins d'achat – formulaire d'étude de consommation
 * Chaque motivation a un message de félicitations personnalisé
 */
export const motivations = [
  {
    id: 'style',
    icon: '✨',
    label: {
      fr: 'Affirmer mon style',
      en: 'Express my style',
    },
    description: {
      fr: 'Je cherche une pièce qui me ressemble et qui se démarque.',
      en: 'I want a piece that looks like me and stands out.',
    },
    congrats: {
      fr: {
        title: 'Style affirmé !',
        message:
          'Votre choix reflète une personnalité unique. Ce tee-shirt va devenir une signature de votre look. Portez-le avec fierté.',
      },
      en: {
        title: 'Style locked in!',
        message:
          'Your choice reflects a unique personality. This tee will become a signature of your look. Wear it with pride.',
      },
    },
  },
  {
    id: 'comfort',
    icon: '☁️',
    label: {
      fr: 'Confort au quotidien',
      en: 'Everyday comfort',
    },
    description: {
      fr: 'Je privilégie le confort et la qualité pour le quotidien.',
      en: 'I prioritize comfort and quality for everyday wear.',
    },
    congrats: {
      fr: {
        title: 'Confort garanti !',
        message:
          'Vous avez choisi le bien-être. Ce tee-shirt vous accompagnera dans toutes vos journées, souple et agréable à porter.',
      },
      en: {
        title: 'Comfort secured!',
        message:
          'You chose well-being. This tee will accompany you every day — soft and pleasant to wear.',
      },
    },
  },
  {
    id: 'gift',
    icon: '🎁',
    label: {
      fr: 'Cadeau pour quelqu’un',
      en: 'A gift for someone',
    },
    description: {
      fr: 'J’offre ce tee-shirt à une personne qui m’est chère.',
      en: 'I’m gifting this tee to someone special.',
    },
    congrats: {
      fr: {
        title: 'Beau geste !',
        message:
          'Offrir un tee-shirt personnalisé, c’est offrir une attention unique. La personne qui le recevra sentira toute la pensée que vous y avez mise.',
      },
      en: {
        title: 'Thoughtful gift!',
        message:
          'Gifting a personalized tee is a unique attention. The person who receives it will feel all the care you put into it.',
      },
    },
  },
  {
    id: 'event',
    icon: '🎉',
    label: {
      fr: 'Événement / occasion',
      en: 'Event / occasion',
    },
    description: {
      fr: 'Pour un anniversaire, un match, un voyage ou une fête.',
      en: 'For a birthday, a match, a trip or a party.',
    },
    congrats: {
      fr: {
        title: 'Prêt pour l’événement !',
        message:
          'Votre tee-shirt sera le compagnon idéal de ce moment spécial. Profitez-en pleinement — et n’oubliez pas de prendre une photo !',
      },
      en: {
        title: 'Ready for the event!',
        message:
          'Your tee will be the perfect companion for this special moment. Enjoy it fully — and don’t forget to take a photo!',
      },
    },
  },
  {
    id: 'collection',
    icon: '🗂️',
    label: {
      fr: 'Compléter ma collection',
      en: 'Complete my collection',
    },
    description: {
      fr: 'J’enrichis mon vestiaire avec une nouvelle pièce unicolore.',
      en: 'I’m expanding my wardrobe with a new solid-color piece.',
    },
    congrats: {
      fr: {
        title: 'Collection enrichie !',
        message:
          'Chaque couleur compte. Cette nouvelle pièce trouve sa place dans votre vestiaire et ouvre de nouvelles combinaisons.',
      },
      en: {
        title: 'Collection upgraded!',
        message:
          'Every color counts. This new piece finds its place in your wardrobe and opens up new combinations.',
      },
    },
  },
  {
    id: 'discovery',
    icon: '🔍',
    label: {
      fr: 'Découvrir une nouvelle couleur',
      en: 'Discover a new color',
    },
    description: {
      fr: 'Je sors de ma zone de confort avec une teinte originale.',
      en: 'I’m stepping out of my comfort zone with an original shade.',
    },
    congrats: {
      fr: {
        title: 'Exploration réussie !',
        message:
          'Oser une nouvelle couleur, c’est déjà un acte de style. Vous allez (re)découvrir votre silhouette sous un autre jour.',
      },
      en: {
        title: 'Exploration unlocked!',
        message:
          'Trying a new color is already a style move. You’re about to rediscover your silhouette in a new light.',
      },
    },
  },
]

export const getMotivationById = (id) => motivations.find((m) => m.id === id)
