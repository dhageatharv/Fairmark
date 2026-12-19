export interface Product {
  id: string;
  name: string;
  flavor: string;
  price: number;
  image: string;
  hoverImage: string;
  description: string;
  abv: string;
  calories: string;
  cultures: string;
  color: string;
  tag?: string;
  ingredients: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'brain-freeze',
    name: 'Brain Freeze',
    flavor: 'Blue Hawaii X Blackberry',
    price: 9.0,
    image: '/assets/brain-freeze-primary.png',
    hoverImage: '/assets/brain-freeze-hover.jpg',
    description: 'Crushed ripe blackberries steeped with blue spirulina, pineapple ferment, and coconut water. Electric blue, shockingly crisp, gut-balancing.',
    abv: '5% ABV',
    calories: '40 Calories',
    cultures: 'Live Ferment Probiotics',
    color: '#0EA5E9',
    tag: 'Bestseller',
    ingredients: ['Wild Blackberry Juice', 'Blue Spirulina Extract', 'Fermented Coconut Water', 'Raw Apple Cider Probiotic Culture', 'Cold-pressed Lime']
  },
  {
    id: 'pan-dulce-vita',
    name: 'Pan Dulce Vita',
    flavor: 'Guava X Lavender Concha',
    price: 9.0,
    image: '/assets/pan-dulce-vita-primary.png',
    hoverImage: '/assets/pan-dulce-vita-hover.jpg',
    description: 'Pink guava puree and dried French lavender blossoms fermented with golden agave nectar. Velvety, aromatic, and pleasantly tart.',
    abv: '5% ABV',
    calories: '40 Calories',
    cultures: 'Live Ferment Probiotics',
    color: '#F472B6',
    ingredients: ['Pink Guava Nectar', 'Culinary Lavender Infusion', 'Fermented Agave', 'Live Kombucha / Water Kefir Culture', 'Vanilla Bean']
  },
  {
    id: 'pucker-up',
    name: 'Pucker Up',
    flavor: 'Green Apple X Sour Watermelon Candy',
    price: 9.0,
    image: '/assets/pucker-up-primary.png',
    hoverImage: '/assets/pucker-up-hover.jpg',
    description: 'Crisp Granny Smith apple juice smashed with tart cold-pressed watermelon. Reminiscent of corner-store sour strips with zero candy syrups.',
    abv: '5% ABV',
    calories: '40 Calories',
    cultures: 'Live Ferment Probiotics',
    color: '#84CC16',
    tag: 'Staff Favorite',
    ingredients: ['Granny Smith Apple Juice', 'Cold-pressed Watermelon', 'Citric Botanical Ferment', 'Probiotic Starter Cultures', 'Sea Salt']
  },
  {
    id: 'purple-rain',
    name: 'Purple Rain',
    flavor: 'Ube X Wild Blueberry Lemonade',
    price: 9.0,
    image: '/assets/purple-rain-primary.png',
    hoverImage: '/assets/purple-rain-hover.jpg',
    description: 'Earthy Filipino purple yam (ube) gently balanced with wild Maine blueberries and tangy lemon ferment. Deep royal purple with a smooth cream finish.',
    abv: '5% ABV',
    calories: '40 Calories',
    cultures: 'Live Ferment Probiotics',
    color: '#A855F7',
    tag: 'Fan Favorite',
    ingredients: ['Steamed Ube Extract', 'Wild Maine Blueberry Juice', 'Fermented Lemon Essence', 'Active Probiotic Culture', 'Sparkling Spring Water']
  },
  {
    id: 'matcha-made',
    name: 'Matcha Made',
    flavor: 'Ceremonial Matcha X Mint Yuzu',
    price: 9.0,
    image: '/assets/matcha-made-primary.png',
    hoverImage: '/assets/matcha-made-hover.jpg',
    description: 'First-harvest Uji ceremonial matcha whipped with sparkling Japanese yuzu and garden spearmint. Clean caffeine lift with live gut bacteria.',
    abv: '5% ABV',
    calories: '40 Calories',
    cultures: 'Live Ferment Probiotics',
    color: '#10B981',
    ingredients: ['Uji Ceremonial Matcha', 'Japanese Yuzu Juice', 'Spearmint Leaf Extract', 'Live Probiotic Culture', 'Pure Mountain Water']
  },
  {
    id: 'pineapple-express',
    name: 'Pineapple Express',
    flavor: 'Charred Pineapple X Spiced Tepache',
    price: 9.0,
    image: '/assets/pineapple-express-primary.png',
    hoverImage: '/assets/pineapple-express-hover.jpg',
    description: 'Traditional Mexican tepache with wood-charred pineapple rinds, Ceylon cinnamon, and piloncillo sugar fermented until dry and effervescent.',
    abv: '5% ABV',
    calories: '40 Calories',
    cultures: 'Live Ferment Probiotics',
    color: '#F59E0B',
    ingredients: ['Charred Pineapple Juice', 'Spiced Tepache Ferment', 'Ceylon Cinnamon & Clove', 'Tibicos Probiotics', 'Mexican Lime']
  }
];
