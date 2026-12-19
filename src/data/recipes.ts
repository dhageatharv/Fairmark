export interface Recipe {
  id: string;
  title: string;
  tag: string;
  image: string;
  prepTime: string;
  spirit: string;
  flavorProfile: string;
  ingredients: string[];
  instructions: string[];
}

export const RECIPES: Recipe[] = [
  {
    id: 'purple-haze',
    title: 'Purple Haze',
    tag: 'Recipes',
    image: '/assets/recipe-1.png',
    prepTime: '3 mins',
    spirit: 'Cultured Cocktail / Low ABV',
    flavorProfile: 'Floral, Wild Berry, Citrus Bloom',
    ingredients: [
      '1 can Vibe Purple Rain (chilled)',
      '1 oz Elderflower cordial or tonic',
      'Fresh wild blackberries & blueberries',
      '1 sprig of bruised garden thyme',
      'Crushed crystal sphere ice'
    ],
    instructions: [
      'Pack a highball glass to the brim with crushed crystal sphere ice.',
      'Pour 1 oz elderflower cordial over the ice base.',
      'Slowly crack and pour chilled Vibe Purple Rain to fill the glass, letting the gradient form.',
      'Slap a thyme sprig between your palms to release the aromatic oils and tuck it beside the fruit garnish.',
      'Serve with a stainless steel or bamboo straw.'
    ]
  },
  {
    id: 'pineapple-deathpunch',
    title: 'Pineapple Deathpunch',
    tag: 'Recipes',
    image: '/assets/recipe-2.png',
    prepTime: '4 mins',
    spirit: 'Charred Tepache Punch',
    flavorProfile: 'Smoky, Tropical, Spiced Cinnamon',
    ingredients: [
      '1 can Vibe Pineapple Express',
      '0.5 oz Fresh lime juice',
      '1 dash Angostura or spiced bitters',
      'Charred cinnamon stick & rosemary sprig',
      'Dehydrated pineapple or lime wheel'
    ],
    instructions: [
      'Fill a copper mug or heavy rocks glass with block ice.',
      'Add fresh lime juice and a dash of spiced bitters.',
      'Top with bubbly Vibe Pineapple Express straight from the can.',
      'Light the tip of a rosemary sprig with a flame for 3 seconds, blow it out, and rest it across the rim for aromatic campfire smoke.',
      'Garnish with charred cinnamon and dehydrated pineapple.'
    ]
  },
  {
    id: 'candy-crush',
    title: 'Candy Crush',
    tag: 'Recipes',
    image: '/assets/recipe-3.png',
    prepTime: '2 mins',
    spirit: 'Sour Watermelon Spritz',
    flavorProfile: 'Electric Sour Apple, Candied Melon, Sea Salt',
    ingredients: [
      '1 can Vibe Pucker Up',
      'Chili lime salt or pink Himalayan salt for rim',
      '2 slices fresh sour green apple',
      'Watermelon wedge',
      'Pebble or crushed ice'
    ],
    instructions: [
      'Rim half of a coupe or rocks glass with lime juice and dip into chili-lime sea salt.',
      'Fill glass loosely with dry pebble ice.',
      'Crack a can of Vibe Pucker Up and pour vigorously to build a frothy live-culture head.',
      'Fan out two paper-thin Granny Smith apple slices on a cocktail pick and balance over the rim.',
      'Enjoy crisp sour bliss with probiotics that support digestion.'
    ]
  }
];
