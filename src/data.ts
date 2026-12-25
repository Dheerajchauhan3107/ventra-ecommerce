export type Product = {
  id: string
  name: string
  category: string
  description: string
  price: number
  discountPrice?: number
  image: string
  gallery: string[]
  colors: string[]
  sizes: string[]
  inStock: boolean
  stock: number
  rating: number
  isNew: boolean
  isTrending: boolean
  specifications: Record<string, string>
}

const photos = [
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62',
  'https://images.unsplash.com/photo-1524805444758-089113d48a6d',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
  'https://images.unsplash.com/photo-1498049794561-7780e7231661',
  'https://images.unsplash.com/photo-1434389677669-e08b4cac3105',
  'https://images.unsplash.com/photo-1543163521-1bf539c55dd2',
  'https://images.unsplash.com/photo-1559563458-527698bf5295',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc',
  'https://images.unsplash.com/photo-1600269452121-4f2416e55c28',
  'https://images.unsplash.com/photo-1539533018447-63fcce2678e3',
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3',
  'https://images.unsplash.com/photo-1547996160-81dfa63595aa',
  'https://images.unsplash.com/photo-1603006905393-cd8b5a56b0ca',
  'https://images.unsplash.com/photo-1556228578-8c89e6adf883',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30',
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7',
  'https://images.unsplash.com/photo-1590658268037-6bf12165a8df',
  'https://images.unsplash.com/photo-1546868871-7041f2a55e12',
  'https://images.unsplash.com/photo-1544816155-12df9643f363',
  'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c',
]

const categories = [
  'Fashion & Clothing',
  'Footwear',
  'Bags & Accessories',
  'Watches',
  'Home & Lifestyle',
  'Electronics & Gadgets',
]

const names = [
  'Sculpted Linen Blazer', 'Alba Knit Polo', 'Contour Wool Trousers', 'Textured Cotton Shirt',
  'Atelier Leather Sneaker', 'Vela Everyday Runner', 'Forma Court Shoe', 'Ridge Trail Sandal',
  'Monument Leather Tote', 'Arc Mini Shoulder Bag', 'Lune Silk Scarf', 'Noma Day Backpack',
  'Era Automatic Watch', 'Noir Minimal Watch', 'Solstice Chronograph', 'Linea Steel Watch',
  'Aria Ceramic Vase', 'Cove Linen Cushion', 'Cedar Scented Candle', 'Elyse Accent Lamp',
  'Pulse Wireless Audio', 'Frame Smart Speaker', 'Orbit Charging Dock', 'Studio Noise-Cancelling Headphones',
]

export const products: Product[] = names.map((name, i) => {
  const category = categories[Math.floor(i / 4)]
  const price = 48 + ((i * 37) % 310)
  const discount = i % 5 === 0 ? Math.round(price * 0.82) : undefined
  const image = `${photos[i]}?auto=format&fit=crop&w=900&q=85`
  return {
    id: `VN-${String(i + 1).padStart(4, '0')}`,
    name,
    category,
    description: `A considered ${name.toLowerCase()} made for everyday rituals, combining refined design with practical comfort and enduring quality.`,
    price,
    discountPrice: discount,
    image,
    gallery: [
      image,
      `${photos[(i + 7) % photos.length]}?auto=format&fit=crop&w=900&q=85`,
      `${photos[(i + 13) % photos.length]}?auto=format&fit=crop&w=900&q=85`,
    ],
    colors: ['Ivory', 'Charcoal', 'Sand', 'Sage'].slice(0, 2 + (i % 3)),
    sizes: category === 'Fashion & Clothing' || category === 'Footwear'
      ? (category === 'Footwear' ? ['39', '40', '41', '42', '43'] : ['XS', 'S', 'M', 'L', 'XL'])
      : [],
    inStock: i !== 9 && i !== 17,
    stock: i === 9 || i === 17 ? 0 : 3 + (i % 12),
    rating: 4.1 + ((i % 8) * 0.1),
    isNew: i >= 18,
    isTrending: i % 3 !== 1,
    specifications: {
      Material: i % 2 ? 'Premium natural blend' : 'Responsibly sourced materials',
      Finish: 'Signature Véntra finish',
      Care: 'Store in a dry place; follow garment or device care guidance',
      Origin: 'Designed by Véntra',
      'Demo data': 'Illustrative product and rating',
    },
  }
})

export const categoriesWithImages = [
  { name: categories[0], image: photos[0] },
  { name: categories[1], image: photos[1] },
  { name: categories[2], image: photos[2] },
  { name: categories[3], image: photos[3] },
  { name: categories[4], image: photos[4] },
  { name: categories[5], image: photos[5] },
]
