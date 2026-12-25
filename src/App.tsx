import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, ChevronDown, Heart, Menu, Minus, Plus, Search, ShoppingBag,
  X, UserRound, Trash2, Check, SlidersHorizontal,
} from 'lucide-react'
import { categoriesWithImages, products, type Product } from './data'

type CartItem = { id: string; quantity: number; color?: string; size?: string }

const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
const effectivePrice = (product: Product) => product.discountPrice ?? product.price

function usePersistentState<T>(key: string, initial: T) {
  const [state, setState] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(state)) }, [key, state])
  return [state, setState] as const
}

function PageShell() {
  const [cart, setCart] = usePersistentState<CartItem[]>('ventra-cart', [])
  const [wishlist, setWishlist] = usePersistentState<string[]>('ventra-wishlist', [])
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
    setCartOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location.pathname])

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const toggleWishlist = (id: string) => setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const addToCart = (product: Product, quantity = 1, color?: string, size?: string) => {
    setCart(prev => {
      const existing = prev.find(x => x.id === product.id && x.color === color && x.size === size)
      if (existing) return prev.map(x => x === existing ? { ...x, quantity: Math.min(product.stock, x.quantity + quantity) } : x)
      return [...prev, { id: product.id, quantity: Math.min(product.stock, quantity), color, size }]
    })
  }

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = query.trim()
    if (trimmed) navigate(`/shop?q=${encodeURIComponent(trimmed)}`)
  }

  const cartItems = cart.map(item => ({ ...item, product: products.find(p => p.id === item.id)! })).filter(x => x.product)
  const subtotal = cartItems.reduce((sum, item) => sum + effectivePrice(item.product) * item.quantity, 0)

  return (
    <div className="app">
      <div className="announcement">
        <span>Complimentary delivery on orders over ₹2,500</span>
        <button aria-label="Close announcement" onClick={e => (e.currentTarget.parentElement?.remove())}><X size={14}/></button>
      </div>
      <header className="header">
        <button className="icon-button mobile-only" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu/></button>
        <Link className="brand" to="/">VÉNTRA</Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/shop">Categories</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search" onClick={() => setSearchOpen(true)}><Search/></button>
          <Link className="icon-button" aria-label="Account" to="/account"><UserRound/></Link>
          <Link className="icon-button wishlist-link" aria-label="Wishlist" to="/wishlist"><Heart/><span>{wishlist.length}</span></Link>
          <button className="icon-button cart-link" aria-label="Shopping cart" onClick={() => setCartOpen(true)}><ShoppingBag/><span>{cartCount}</span></button>
        </div>
      </header>

      {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)} />}
      <aside className={`mobile-menu ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
        <button className="icon-button close" onClick={() => setMenuOpen(false)}><X/></button>
        <Link to="/">Home</Link><Link to="/shop">Shop All</Link>
        {categoriesWithImages.map(c => <Link key={c.name} to={`/category/${encodeURIComponent(c.name)}`}>{c.name}</Link>)}
        <Link to="/about">About</Link><Link to="/contact">Contact</Link>
      </aside>

      {searchOpen && (
        <div className="search-overlay" role="dialog" aria-label="Search">
          <button className="icon-button search-close" onClick={() => setSearchOpen(false)}><X/></button>
          <form onSubmit={submitSearch}>
            <Search/>
            <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search the collection" aria-label="Search the collection"/>
            <button type="submit">Search</button>
          </form>
        </div>
      )}

      {cartOpen && <div className="overlay" onClick={() => setCartOpen(false)} />}
      <aside className={`cart-drawer ${cartOpen ? 'open' : ''}`} aria-hidden={!cartOpen}>
        <div className="drawer-heading"><h2>Your bag <span>({cartCount})</span></h2><button className="icon-button" onClick={() => setCartOpen(false)}><X/></button></div>
        {cartItems.length === 0 ? (
          <div className="drawer-empty"><ShoppingBag/><h3>Your bag is empty</h3><p>Explore pieces made for every day.</p><button className="button dark" onClick={() => { setCartOpen(false); navigate('/shop') }}>Explore the shop</button></div>
        ) : (
          <>
            <div className="drawer-items">{cartItems.map(item => (
              <div className="drawer-item" key={`${item.id}-${item.color}-${item.size}`}>
                <img src={item.product.image} alt={item.product.name}/>
                <div><h4>{item.product.name}</h4><p>{item.color}{item.size ? ` / ${item.size}` : ''}</p><strong>{money(effectivePrice(item.product))}</strong>
                  <div className="mini-qty"><button onClick={() => setCart(prev => prev.map(x => x === item ? { ...x, quantity: Math.max(1, x.quantity - 1) } : x))}><Minus/></button><span>{item.quantity}</span><button onClick={() => setCart(prev => prev.map(x => x === item ? { ...x, quantity: Math.min(item.product.stock, x.quantity + 1) } : x))}><Plus/></button></div>
                </div>
                <button className="icon-button" onClick={() => setCart(prev => prev.filter(x => x !== item))}><Trash2/></button>
              </div>
            ))}</div>
            <div className="drawer-footer"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p>Shipping and taxes calculated at checkout.</p><button className="button dark" onClick={() => { setCartOpen(false); navigate('/checkout') }}>Proceed to checkout</button></div>
          </>
        )}
      </aside>

      <main>
        <Routes>
          <Route path="/" element={<Home wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>} />
          <Route path="/shop" element={<Shop wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>} />
          <Route path="/category/:name" element={<Shop wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>} />
          <Route path="/product/:id" element={<ProductPage wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>} />
          <Route path="/wishlist" element={<Wishlist wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>} />
          <Route path="/cart" element={<Cart cart={cart} setCart={setCart}/>} />
          <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart}/>} />
          <Route path="/confirmation/:number" element={<Confirmation/>}/>
          <Route path="/account" element={<Account/>}/>
          <Route path="/about" element={<InfoPage title="About VÉNTRA" eyebrow="Our philosophy"><p>VÉNTRA is a curated lifestyle destination built around enduring design, thoughtful materials and the pleasure of everyday objects.</p><p>Our collection brings together fashion, footwear, accessories, homeware and considered technology. It is designed as a demonstration of a modern premium retail experience—not a claim of real inventory or commercial availability.</p><div className="story-grid"><div><span>01</span><h3>Considered selection</h3><p>Every piece begins with use, proportion and purpose.</p></div><div><span>02</span><h3>Enduring style</h3><p>We favour quiet confidence over passing trends.</p></div><div><span>03</span><h3>Better experience</h3><p>Discovery should feel clear, personal and effortless.</p></div></div></InfoPage>}/>
          <Route path="/contact" element={<Contact/>}/>
          <Route path="/faq" element={<Faq/>}/>
          <Route path="/shipping" element={<Policy title="Shipping Policy"><p>Demonstration orders are not dispatched and no physical shipment takes place.</p><h3>Illustrative delivery</h3><p>Complimentary standard delivery is shown for orders above ₹2,500. Regional delivery times and fees would normally be confirmed before checkout.</p></Policy>}/>
          <Route path="/returns" element={<Policy title="Return & Refund Policy"><p>This storefront is a demonstration; orders do not create real purchases or payments.</p><h3>Illustrative policy</h3><p>Unused items would normally be returnable within 30 days of delivery, subject to original condition and packaging.</p></Policy>}/>
          <Route path="/privacy" element={<Policy title="Privacy Policy"><p>Demo form entries are not sent to a server. Cart and wishlist selections are stored only in this browser’s local storage.</p><h3>Data collection</h3><p>Do not enter real payment, identity or sensitive personal information. Account functionality is an interface demonstration only.</p></Policy>}/>
          <Route path="/terms" element={<Policy title="Terms & Conditions"><p>VÉNTRA is a demonstration e-commerce experience. All products, prices, ratings and commercial offers are illustrative.</p><p>No payment is collected and no real purchase or contract is created.</p></Policy>}/>
          <Route path="*" element={<NotFound/>}/>
        </Routes>
      </main>
      <Footer/>
    </div>
  )
}

function ProductCard({ product, wishlist, toggleWishlist, addToCart }: {
  product: Product
  wishlist: string[]
  toggleWishlist: (id: string) => void
  addToCart: (product: Product, quantity?: number, color?: string, size?: string) => void
}) {
  const liked = wishlist.includes(product.id)
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link to={`/product/${product.id}`}><img src={product.image} alt={product.name} loading="lazy"/></Link>
        {product.discountPrice && <span className="sale-tag">Sale</span>}
        <button className={`heart ${liked ? 'active' : ''}`} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggleWishlist(product.id)}><Heart fill={liked ? 'currentColor' : 'none'}/></button>
        <button className="quick-add" disabled={!product.inStock} onClick={() => addToCart(product, 1, product.colors[0], product.sizes[0])}>{product.inStock ? 'Quick add' : 'Out of stock'}</button>
      </div>
      <div className="product-meta">
        <p className="product-category">{product.category}</p>
        <Link to={`/product/${product.id}`}><h3>{product.name}</h3></Link>
        <div className="price">{product.discountPrice ? <><strong>{money(product.discountPrice)}</strong><del>{money(product.price)}</del></> : <strong>{money(product.price)}</strong>}</div>
      </div>
    </article>
  )
}

function Home({ wishlist, toggleWishlist, addToCart }: any) {
  const trending = products.filter(p => p.isTrending).slice(0, 8)
  const newArrivals = products.filter(p => p.isNew).slice(0, 4)
  const best = [products[1], products[5], products[12], products[23]]
  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">The new season</p>
          <h1>Discover Your<br/>Everyday <em>Extraordinary.</em></h1>
          <p>Explore thoughtfully selected products designed to elevate your everyday lifestyle.</p>
          <div className="hero-actions"><Link className="button dark" to="/shop">Explore collection</Link><Link className="text-link" to="/shop?sort=newest">Discover what’s new <ArrowRight/></Link></div>
        </div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=88" alt="Editorial fashion collection"/></div>
      </section>

      <section className="section category-section">
        <div className="section-heading"><div><p className="eyebrow">Curated for you</p><h2>Shop by category</h2></div><Link className="text-link" to="/shop">View all <ArrowRight/></Link></div>
        <div className="category-grid">{categoriesWithImages.map((category, i) => (
          <Link className={`category-card category-${i}`} key={category.name} to={`/category/${encodeURIComponent(category.name)}`}>
            <img src={`${category.image}?auto=format&fit=crop&w=900&q=82`} alt={category.name} loading="lazy"/>
            <div><h3>{category.name}</h3><span>Explore <ArrowRight/></span></div>
          </Link>
        ))}</div>
      </section>

      <section className="section">
        <div className="section-heading"><div><p className="eyebrow">Most considered</p><h2>Trending now</h2></div><Link className="text-link" to="/shop">View all <ArrowRight/></Link></div>
        <div className="product-grid">{trending.slice(0, 4).map(p => <ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div>
      </section>

      <section className="campaign">
        <img src="https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1800&q=86" alt="Seasonal campaign"/>
        <div><p className="eyebrow">Seasonal edit</p><h2>The art of<br/>dressing slowly</h2><p>Light layers, tactile materials and a quieter approach to getting dressed.</p><Link className="button light" to="/shop?sort=newest">Shop the edit</Link></div>
      </section>

      <section className="section split-section">
        <div><p className="eyebrow">Just arrived</p><h2>New arrivals</h2></div>
        <div className="product-grid four">{newArrivals.map(p => <ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div>
      </section>

      <section className="section">
        <div className="section-heading"><div><p className="eyebrow">Curated favourites</p><h2>Best sellers</h2></div><p className="demo-note">Illustrative selection</p></div>
        <div className="product-grid">{best.map(p => <ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div>
      </section>

      <section className="brand-story">
        <div className="story-image"><img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=86" alt="Véntra concept store"/></div>
        <div className="story-copy"><p className="eyebrow">The Véntra philosophy</p><h2>Beyond shopping.<br/><em>A better experience.</em></h2><p>We believe the objects you live with should feel personal, purposeful and beautifully made. VÉNTRA brings together modern essentials with a point of view.</p><Link className="text-link" to="/about">Our story <ArrowRight/></Link></div>
      </section>
      <Newsletter/>
    </>
  )
}

function Shop({ wishlist, toggleWishlist, addToCart }: any) {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const categoryParam = location.pathname.startsWith('/category/') ? decodeURIComponent(location.pathname.split('/').pop() || '') : ''
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [visible, setVisible] = useState(12)
  const selectedCategory = categoryParam || params.get('category') || 'All'
  const search = (params.get('q') || '').trim().toLowerCase()
  const sort = params.get('sort') || 'featured'
  const availability = params.get('availability') || 'all'
  const min = Number(params.get('min') || 0)
  const max = Number(params.get('max') || 1000)

  let filtered = products.filter(p => (selectedCategory === 'All' || p.category === selectedCategory)
    && effectivePrice(p) >= min && effectivePrice(p) <= max
    && (availability === 'all' || (availability === 'in-stock' ? p.inStock : !p.inStock))
    && (!search || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(search)))
  if (sort === 'low') filtered = [...filtered].sort((a,b) => effectivePrice(a)-effectivePrice(b))
  if (sort === 'high') filtered = [...filtered].sort((a,b) => effectivePrice(b)-effectivePrice(a))
  if (sort === 'newest') filtered = [...filtered].sort((a,b) => Number(b.isNew)-Number(a.isNew))
  if (sort === 'popular') filtered = [...filtered].sort((a,b) => b.rating-a.rating)

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    setParams(next)
  }
  const clear = () => setParams({})
  return (
    <div className="shop-page">
      <div className="page-heading"><p className="eyebrow">{search ? 'Search results' : 'The collection'}</p><h1>{search ? `“${params.get('q')}”` : selectedCategory === 'All' ? 'Shop all' : selectedCategory}</h1><p>{filtered.length} pieces</p></div>
      <div className="shop-toolbar">
        <button className="filter-toggle" onClick={() => setFiltersOpen(v => !v)}><SlidersHorizontal/> Filters</button>
        <span>{filtered.length} products</span>
        <label>Sort:
          <select value={sort} onChange={e => setFilter('sort', e.target.value)}>
            <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="newest">Newest</option><option value="popular">Popularity (illustrative)</option>
          </select>
        </label>
      </div>
      <div className="shop-layout">
        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          <div className="filter-heading"><h3>Filters</h3><button onClick={clear}>Clear all</button></div>
          <div className="filter-group"><h4>Category</h4>{['All', ...categoriesWithImages.map(c => c.name)].map(c => <label key={c}><input type="radio" checked={selectedCategory === c} onChange={() => { if (categoryParam) navigate('/shop'); setFilter('category', c === 'All' ? '' : c) }}/><span>{c}</span></label>)}</div>
          <div className="filter-group"><h4>Availability</h4><label><input type="radio" checked={availability === 'all'} onChange={() => setFilter('availability', '')}/><span>All</span></label><label><input type="radio" checked={availability === 'in-stock'} onChange={() => setFilter('availability', 'in-stock')}/><span>In stock</span></label><label><input type="radio" checked={availability === 'out'} onChange={() => setFilter('availability', 'out')}/><span>Out of stock</span></label></div>
          <div className="filter-group"><h4>Price range</h4><div className="range-inputs"><input type="number" min="0" value={min} onChange={e => setFilter('min', e.target.value)} aria-label="Minimum price"/><span>—</span><input type="number" min="0" value={max} onChange={e => setFilter('max', e.target.value)} aria-label="Maximum price"/></div></div>
        </aside>
        <div>
          {filtered.length ? <div className="product-grid shop-grid">{filtered.slice(0, visible).map(p => <ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div> :
            <div className="empty-state"><Search/><h2>No pieces found</h2><p>Try removing filters or searching for another term.</p><button className="button dark" onClick={clear}>Clear filters</button></div>}
          {visible < filtered.length && <button className="load-more" onClick={() => setVisible(v => v + 8)}>Load more</button>}
        </div>
      </div>
    </div>
  )
}

function ProductPage({ wishlist, toggleWishlist, addToCart }: any) {
  const { id } = useParams()
  const product = products.find(p => p.id === id)
  const [image, setImage] = useState(product?.image || '')
  const [color, setColor] = useState(product?.colors[0] || '')
  const [size, setSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    if (product) {
      setImage(product.image); setColor(product.colors[0] || ''); setSize(''); setQuantity(1)
      document.title = `${product.name} — VÉNTRA`
    }
  }, [id])
  if (!product) return <NotFound/>
  const handleAdd = (buyNow = false) => {
    if (product.sizes.length && !size) { setError('Please select a size.'); return }
    if (!product.inStock) { setError('This item is currently out of stock.'); return }
    setError('')
    addToCart(product, quantity, color, size)
    if (buyNow) navigate('/checkout')
  }
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4)
  return (
    <div className="product-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to={`/category/${encodeURIComponent(product.category)}`}>{product.category}</Link><span>/</span><span>{product.name}</span></div>
      <div className="product-detail">
        <div className="gallery">
          <div className="thumbnails">{product.gallery.map((img, i) => <button key={i} className={image === img ? 'active' : ''} onClick={() => setImage(img)}><img src={img} alt={`${product.name} view ${i+1}`}/></button>)}</div>
          <div className="main-image"><img src={image} alt={product.name}/></div>
        </div>
        <div className="product-info">
          <p className="eyebrow">{product.category}</p><h1>{product.name}</h1>
          <p className="demo-rating">Demonstration rating: {product.rating.toFixed(1)} / 5</p>
          <div className="detail-price">{product.discountPrice ? <><strong>{money(product.discountPrice)}</strong><del>{money(product.price)}</del><span>{Math.round((1-product.discountPrice/product.price)*100)}% off</span></> : <strong>{money(product.price)}</strong>}</div>
          <p className="description">{product.description}</p>
          {product.colors.length > 0 && <div className="option-group"><div><h3>Colour</h3><span>{color}</span></div><div className="swatches">{product.colors.map(c => <button key={c} className={color === c ? 'active' : ''} title={c} onClick={() => setColor(c)}><span style={{ background: c === 'Ivory' ? '#ece8dc' : c === 'Charcoal' ? '#323232' : c === 'Sand' ? '#c6ae8d' : c === 'Sage' ? '#9ba08c' : '#7d766c' }}/></button>)}</div></div>}
          {product.sizes.length > 0 && <div className="option-group"><div><h3>Size</h3><span>{size || 'Select'}</span></div><div className="sizes">{product.sizes.map(s => <button key={s} className={size === s ? 'active' : ''} onClick={() => setSize(s)}>{s}</button>)}</div></div>}
          <div className="purchase-row"><div className="quantity"><button onClick={() => setQuantity(q => Math.max(1, q-1))}><Minus/></button><span>{quantity}</span><button onClick={() => setQuantity(q => Math.min(product.stock, q+1))}><Plus/></button></div><button className="button dark" disabled={!product.inStock} onClick={() => handleAdd(false)}>{product.inStock ? 'Add to bag' : 'Out of stock'}</button><button className={`heart-detail ${wishlist.includes(product.id) ? 'active' : ''}`} onClick={() => toggleWishlist(product.id)}><Heart fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}/></button></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="buy-now" disabled={!product.inStock} onClick={() => handleAdd(true)}>Buy now — demonstration checkout</button>
          <p className={`stock ${product.inStock ? '' : 'out'}`}>{product.inStock ? `In stock — ${product.stock} available` : 'Currently unavailable'}</p>
          <div className="detail-accordions">
            <details open><summary>Product specifications <ChevronDown/></summary><dl>{Object.entries(product.specifications).map(([k,v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></details>
            <details><summary>Shipping information <ChevronDown/></summary><p>Complimentary standard delivery over ₹2,500. No real shipment is created in this demo.</p></details>
            <details><summary>Returns <ChevronDown/></summary><p>Illustrative 30-day return policy. No real order or refund will be processed.</p></details>
          </div>
        </div>
      </div>
      {related.length > 0 && <section className="section related"><div className="section-heading"><h2>You may also like</h2></div><div className="product-grid">{related.map(p => <ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div></section>}
    </div>
  )
}

function Wishlist({ wishlist, toggleWishlist, addToCart }: any) {
  const items = products.filter(p => wishlist.includes(p.id))
  return <div className="inner-page"><div className="page-heading"><p className="eyebrow">Saved pieces</p><h1>My wishlist</h1></div>{items.length ? <div className="product-grid">{items.map(p => <ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div> : <div className="empty-state"><Heart/><h2>Your wishlist is empty</h2><p>Save the pieces you love to find them easily.</p><Link className="button dark" to="/shop">Explore the collection</Link></div>}</div>
}

function Cart({ cart, setCart }: { cart: CartItem[], setCart: (value: CartItem[] | ((prev: CartItem[]) => CartItem[])) => void }) {
  const navigate = useNavigate()
  const items = cart.map(item => ({ ...item, product: products.find(p => p.id === item.id)! })).filter(x => x.product)
  const subtotal = items.reduce((sum, x) => sum + effectivePrice(x.product) * x.quantity, 0)
  const shipping = subtotal >= 2500 || subtotal === 0 ? 0 : 150
  const update = (item: typeof items[number], quantity: number) => setCart(prev => prev.map(x => x === item ? { ...x, quantity: Math.max(1, Math.min(item.product.stock, quantity)) } : x))
  return <div className="inner-page cart-page"><div className="page-heading"><p className="eyebrow">Your selection</p><h1>Shopping bag</h1></div>
    {items.length ? <div className="cart-layout"><div className="cart-table"><div className="cart-row header-row"><span>Product</span><span>Quantity</span><span>Total</span></div>{items.map(item => <div className="cart-row" key={`${item.id}-${item.color}-${item.size}`}><div className="cart-product"><img src={item.product.image} alt={item.product.name}/><div><h3>{item.product.name}</h3><p>{item.color}{item.size ? ` / ${item.size}` : ''}</p><strong>{money(effectivePrice(item.product))}</strong></div></div><div className="quantity"><button onClick={() => update(item, item.quantity-1)}><Minus/></button><span>{item.quantity}</span><button onClick={() => update(item, item.quantity+1)}><Plus/></button></div><strong>{money(effectivePrice(item.product)*item.quantity)}</strong><button className="remove-link" onClick={() => setCart(prev => prev.filter(x => x !== item))}><Trash2/> Remove</button></div>)}</div><aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Shipping</span><strong>{shipping ? money(shipping) : 'Complimentary'}</strong></div><div className="summary-total"><span>Total</span><strong>{money(subtotal+shipping)}</strong></div><button className="button dark" onClick={() => navigate('/checkout')}>Proceed to checkout</button><button className="text-link centered" onClick={() => navigate('/shop')}>Continue shopping</button></aside></div> : <div className="empty-state"><ShoppingBag/><h2>Your bag is empty</h2><p>Explore pieces made for every day.</p><Link className="button dark" to="/shop">Continue shopping</Link></div>}
  </div>
}

function Checkout({ cart, setCart }: { cart: CartItem[], setCart: (value: CartItem[]) => void }) {
  const navigate = useNavigate()
  const [coupon, setCoupon] = useState('')
  const [couponState, setCouponState] = useState('')
  const [errors, setErrors] = useState<Record<string,string>>({})
  const items = cart.map(item => ({ ...item, product: products.find(p => p.id === item.id)! })).filter(x => x.product)
  const subtotal = items.reduce((sum, x) => sum + effectivePrice(x.product) * x.quantity, 0)
  const shipping = subtotal >= 2500 || subtotal === 0 ? 0 : 150
  const discount = couponState === 'VENTRA10' ? subtotal * 0.1 : 0
  const total = subtotal + shipping - discount
  const applyCoupon = () => setCouponState(coupon.trim().toUpperCase() === 'VENTRA10' ? 'VENTRA10' : 'invalid')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const required = ['name','email','phone','address','city','state','pin','country']
    const next: Record<string,string> = {}
    required.forEach(field => { if (!String(data.get(field) || '').trim()) next[field] = 'This field is required.' })
    if (String(data.get('email') || '') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get('email')))) next.email = 'Enter a valid email address.'
    setErrors(next)
    if (Object.keys(next).length === 0) {
      const number = `VN-${Date.now().toString().slice(-8)}`
      setCart([])
      navigate(`/confirmation/${number}`)
    }
  }
  if (!items.length) return <div className="inner-page"><div className="empty-state"><ShoppingBag/><h2>Your bag is empty</h2><Link className="button dark" to="/shop">Continue shopping</Link></div></div>
  return <div className="checkout-page"><div className="checkout-heading"><Link className="brand" to="/">VÉNTRA</Link><div><span>Secure demonstration checkout</span></div></div><form className="checkout-layout" onSubmit={submit}>
    <div className="checkout-form"><p className="demo-banner">No real payment or purchase will take place. Please use demonstration information only.</p><h1>Delivery details</h1>
      <div className="form-grid">{[
        ['name','Full name','text'],['email','Email address','email'],['phone','Phone number','tel'],['address','Address','text'],['city','City','text'],['state','State','text'],['pin','PIN code','text'],['country','Country','text'],
      ].map(([field,label,type]) => <label className={field === 'address' ? 'full' : ''} key={field}>{label}<input name={field} type={type} placeholder={label}/>{errors[field] && <span className="form-error">{errors[field]}</span>}</label>)}</div>
      <h2>Delivery method</h2><label className="delivery-option"><input type="radio" name="delivery" defaultChecked/><span><strong>Standard delivery</strong><small>Illustrative 3–5 business days</small></span><b>{shipping ? money(shipping) : 'Free'}</b></label>
      <button className="button dark checkout-submit" type="submit">Place demonstration order</button>
    </div>
    <aside className="checkout-summary"><h2>Order summary</h2>{items.map(item => <div className="checkout-item" key={item.id}><div><img src={item.product.image} alt={item.product.name}/><span>{item.quantity}</span></div><p>{item.product.name}<small>{item.color}{item.size ? ` / ${item.size}` : ''}</small></p><strong>{money(effectivePrice(item.product)*item.quantity)}</strong></div>)}
      <div className="coupon"><input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Coupon code"/><button type="button" onClick={applyCoupon}>Apply</button></div>
      {couponState === 'VENTRA10' && <p className="coupon-success"><Check/> VENTRA10 applied</p>}{couponState === 'invalid' && <p className="form-error">Try VENTRA10 for the demo discount.</p>}
      <div className="totals"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>{discount > 0 && <div><span>Discount</span><strong>-{money(discount)}</strong></div>}<div><span>Shipping</span><strong>{shipping ? money(shipping) : 'Free'}</strong></div><div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div></div>
    </aside>
  </form></div>
}

function Confirmation() {
  const { number } = useParams()
  return <div className="confirmation"><div className="confirmation-mark"><Check/></div><p className="eyebrow">Demonstration complete</p><h1>Thank you for your visit.</h1><p>Your simulated order has been created. No payment was taken and no real purchase will be shipped.</p><div className="order-number"><span>Order reference</span><strong>{number}</strong></div><Link className="button dark" to="/shop">Continue exploring</Link></div>
}

function Account() {
  const [mode, setMode] = useState<'sign-in'|'register'>('sign-in')
  const [signedIn, setSignedIn] = useState(false)
  const [message, setMessage] = useState('')
  const submitDemo = (event: FormEvent) => {
    event.preventDefault()
    setSignedIn(true)
    setMessage('Demo account opened locally. No credentials were transmitted.')
  }
  if (signedIn) return <div className="inner-page account-page"><div className="account-header"><p className="eyebrow">Customer account demo</p><h1>Welcome, Guest</h1><button className="text-link" onClick={() => setSignedIn(false)}>Log out</button></div><div className="account-grid"><aside><button className="active">Overview</button><Link to="/wishlist">Wishlist</Link><button>Orders</button></aside><div><h2>Recent orders</h2><div className="no-orders"><ShoppingBag/><p>No demonstration orders yet.</p></div><p className="demo-note">{message}</p></div></div></div>
  return <div className="auth-page"><div className="auth-panel"><div className="auth-tabs"><button className={mode==='sign-in'?'active':''} onClick={() => setMode('sign-in')}>Sign in</button><button className={mode==='register'?'active':''} onClick={() => setMode('register')}>Create account</button></div><p className="eyebrow">Customer account demo</p><h1>{mode==='sign-in'?'Welcome back':'Create an account'}</h1><p>This local demo does not authenticate or transmit credentials.</p><form onSubmit={submitDemo}>{mode==='register' && <label>Full name<input required type="text"/></label>}<label>Email<input required type="email"/></label><label>Password<input required type="password" minLength={6}/></label><button className="button dark" type="submit">{mode==='sign-in'?'Sign in demo':'Create demo account'}</button></form></div></div>
}

function Contact() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!data.get('name') || !data.get('email') || !data.get('message')) { setError('Please complete all fields.'); return }
    setError('')
    setSent(true)
  }
  return <div className="inner-page contact-page"><div className="page-heading"><p className="eyebrow">We’re here to help</p><h1>Contact VÉNTRA</h1></div><div className="contact-layout"><div><h2>Let’s talk</h2><p>Questions about the demonstration, an order, or the collection? Send a message below.</p><dl><div><dt>Email</dt><dd>hello@ventra.demo</dd></div><div><dt>Hours</dt><dd>Monday–Friday, 9:00–18:00 IST</dd></div></dl></div>{sent ? <div className="form-success"><Check/><h2>Message prepared</h2><p>Your demo enquiry was validated locally. It was not sent to a server.</p><button className="text-link" onClick={() => setSent(false)}>Send another message</button></div> : <form onSubmit={submit}><label>Name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label><label>Subject<select name="subject"><option>General enquiry</option><option>Product information</option><option>Shipping</option><option>Returns</option></select></label><label>Message<textarea name="message" rows={5} required/></label>{error && <p className="form-error">{error}</p>}<button className="button dark" type="submit">Send message</button></form>}</div></div>
}

function Faq() {
  const faqs = [
    ['Is VÉNTRA a real store?', 'No. This website is a fully local demonstration of a premium e-commerce experience. Products, stock, ratings and prices are illustrative.'],
    ['Will I be charged?', 'No. Checkout does not collect card details or process payments.'],
    ['Where is my cart stored?', 'Cart and wishlist selections are stored in your browser using local storage.'],
    ['Can I use the VENTRA10 coupon?', 'Yes, VENTRA10 is a demo coupon that illustrates 10% discount calculations at checkout.'],
    ['How do I reset the demo?', 'Clear this site’s browser storage to remove the cart, wishlist and account demo state.'],
  ]
  return <div className="inner-page faq-page"><div className="page-heading"><p className="eyebrow">Frequently asked</p><h1>Help & answers</h1></div><div className="faq-list">{faqs.map(([q,a]) => <details key={q}><summary>{q}<ChevronDown/></summary><p>{a}</p></details>)}</div></div>
}

function InfoPage({ title, eyebrow, children }: { title: string, eyebrow: string, children: ReactNode }) {
  useEffect(() => { document.title = `${title} — VÉNTRA` }, [title])
  return <div className="inner-page info-page"><div className="page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>{children}</div>
}
function Policy({ title, children }: { title: string, children: ReactNode }) { return <InfoPage title={title} eyebrow="Customer care">{children}</InfoPage> }

function NotFound() {
  return <div className="not-found"><p className="eyebrow">404</p><h1>This page has wandered off.</h1><p>The piece you’re looking for may have moved, or the link may be incomplete.</p><Link className="button dark" to="/">Return home</Link></div>
}

function Newsletter() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const submitNewsletter = (event: FormEvent) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMessage('Please enter a valid email address.') ; return }
    setMessage('Thank you. You’re on the VÉNTRA demo mailing list.')
  }
  return <section className="newsletter"><p className="eyebrow">VÉNTRA letters</p><h2>A considered inbox.</h2><p>Receive new arrivals, editorial stories and private collection notes.</p><form onSubmit={submitNewsletter}><input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Email address" aria-label="Email address"/><button type="submit">Subscribe <ArrowRight/></button></form>{message && <p className="newsletter-message">{message}</p>}<small>Demo signup: no email is sent or stored by a server.</small></section>
}

function Footer() {
  return <footer className="footer"><div className="footer-main"><div className="footer-brand"><Link className="brand" to="/">VÉNTRA</Link><p>Beyond shopping.<br/>A better experience.</p><div className="socials"><a href="https://instagram.com" aria-label="Instagram">IG</a><a href="https://facebook.com" aria-label="Facebook">FB</a><a href="https://x.com" aria-label="X">X</a></div></div><div><h3>Discover</h3><Link to="/shop">Shop all</Link>{categoriesWithImages.slice(0,4).map(c => <Link key={c.name} to={`/category/${encodeURIComponent(c.name)}`}>{c.name}</Link>)}</div><div><h3>Customer care</h3><Link to="/contact">Contact us</Link><Link to="/faq">FAQ</Link><Link to="/shipping">Shipping</Link><Link to="/returns">Returns & refunds</Link></div><div><h3>VÉNTRA</h3><Link to="/about">About us</Link><Link to="/account">Account demo</Link><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms & conditions</Link></div></div><div className="footer-bottom"><span>© 2026 VÉNTRA. Demonstration store.</span><span>Designed & developed by DC DEVELOPERS</span></div></footer>
}

export default function App() {
  return <PageShell/>
}
