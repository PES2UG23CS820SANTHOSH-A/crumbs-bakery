'use client'
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Product, Category, CartItem, User } from '@/types'

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [cartOpen, setCartOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user))
    fetch('/api/categories').then(r => r.json()).then(setCategories)
    fetch('/api/products').then(r => r.json()).then(d => { setProducts(d); setLoading(false) })
    const saved = localStorage.getItem('cart')
    if (saved) setCart(JSON.parse(saved))
  }, [])

  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])

  const addToCart = (product: Product) => {
    setCart(prev => {
      const exists = prev.find(i => i.product.id === product.id)
      if (exists) return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
      return [...prev, { product, quantity: 1 }]
    })
    toast.success(`${product.name} added!`, { icon: '🛒' })
  }

  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.product.id !== id))
  const updateQty = (id: string, qty: number) => {
    if (qty < 1) return removeFromCart(id)
    setCart(prev => prev.map(i => i.product.id === id ? { ...i, quantity: qty } : i))
  }

  const cartTotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)

  const filtered = products.filter(p => {
    const matchesCat = activeCategory === 'all' || p.categoryId === activeCategory
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase())
    return matchesCat && matchesSearch
  })

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    toast.success('Logged out!')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-2)' }}>
      {/* HEADER */}
      <header style={{ background: '#fff', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100, boxShadow: 'var(--shadow-sm)' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 16, height: 64 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span style={{ fontSize: 28 }}>🥐</span>
            <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 22, color: 'var(--brand)' }}>Crumbs</span>
          </div>
          <div style={{ flex: 1, maxWidth: 480, margin: '0 auto' }}>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cakes, breads, cookies..."
                style={{ width: '100%', padding: '10px 14px 10px 40px', border: '1.5px solid var(--border)', borderRadius: 50, fontSize: 14, outline: 'none', background: 'var(--surface-2)', transition: 'border 0.2s' }}
                onFocus={e => e.target.style.borderColor = 'var(--brand)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            {user ? (
              <>
                {user.role === 'ADMIN' && (
                  <a href="/admin" style={{ padding: '8px 16px', background: 'var(--brand-light)', color: 'var(--brand)', borderRadius: 50, fontSize: 13, fontWeight: 600 }}>⚙️ Admin</a>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>{user.name[0]}</div>
                  <button onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--text-2)', fontSize: 13, cursor: 'pointer' }}>Logout</button>
                </div>
              </>
            ) : (
              <a href="/login" style={{ padding: '8px 20px', background: 'var(--brand)', color: '#fff', borderRadius: 50, fontSize: 14, fontWeight: 600 }}>Login</a>
            )}
            <button onClick={() => setCartOpen(true)} style={{ position: 'relative', background: cartCount > 0 ? 'var(--brand)' : 'var(--surface-3)', border: 'none', borderRadius: 50, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 14, color: cartCount > 0 ? '#fff' : 'var(--text)', transition: 'all 0.2s' }}>
              🛒 {cartCount > 0 ? `${cartCount} items · ₹${cartTotal}` : 'Cart'}
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <div style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #FF9A5C 50%, #FFD166 100%)', padding: '48px 20px', overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 300, height: 300, background: 'rgba(255,255,255,0.08)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: -60, left: '40%', width: 200, height: 200, background: 'rgba(255,255,255,0.06)', borderRadius: '50%' }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>⚡ 30 min delivery</span>
            <span style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>🌟 4.9 Rating</span>
          </div>
          <h1 style={{ color: '#fff', fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 800, maxWidth: 500, lineHeight: 1.15, marginBottom: 12 }}>
            Fresh Baked Goodness,<br />Delivered to Your Door 🥐
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 16, maxWidth: 400, marginBottom: 20 }}>
            Artisan breads, dreamy cakes, and buttery pastries made with love every morning.
          </p>
          <button onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
            style={{ background: '#fff', color: 'var(--brand)', border: 'none', padding: '12px 28px', borderRadius: 50, fontWeight: 700, fontSize: 15, boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            Shop Now →
          </button>
        </div>
      </div>

      {/* DELIVERY BADGES */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)' }}>
        <div className="container" style={{ display: 'flex', gap: 24, padding: '14px 20px', overflowX: 'auto' }}>
          {[['🕐', '30 Min', 'Delivery'], ['🌿', '100%', 'Fresh'], ['🚫', 'No', 'Preservatives'], ['💳', 'Safe', 'Payments'], ['🔄', 'Easy', 'Returns']].map(([icon, b, s]) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, padding: '0 12px', borderRight: '1px solid var(--border)' }}>
              <span style={{ fontSize: 18 }}>{icon}</span>
              <div><div style={{ fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>{b} {s}</div></div>
            </div>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', position: 'sticky', top: 64, zIndex: 90 }}>
        <div className="container">
          <div style={{ display: 'flex', gap: 8, padding: '12px 0', overflowX: 'auto' }}>
            <button onClick={() => setActiveCategory('all')}
              style={{ padding: '8px 20px', borderRadius: 50, border: '1.5px solid', borderColor: activeCategory === 'all' ? 'var(--brand)' : 'var(--border)', background: activeCategory === 'all' ? 'var(--brand)' : 'transparent', color: activeCategory === 'all' ? '#fff' : 'var(--text)', fontWeight: 600, fontSize: 13, flexShrink: 0, transition: 'all 0.2s' }}>
              All Items
            </button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                style={{ padding: '8px 20px', borderRadius: 50, border: '1.5px solid', borderColor: activeCategory === cat.id ? 'var(--brand)' : 'var(--border)', background: activeCategory === cat.id ? 'var(--brand)' : 'transparent', color: activeCategory === cat.id ? '#fff' : 'var(--text)', fontWeight: 600, fontSize: 13, flexShrink: 0, transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6 }}>
                {cat.emoji} {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CATALOG */}
      <div id="catalog" className="container" style={{ padding: '32px 20px' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ height: 180, background: '#f0f0f0', animation: 'pulse 1.5s ease-in-out infinite' }} />
                <div style={{ padding: 16 }}>
                  <div style={{ height: 16, background: '#f0f0f0', borderRadius: 8, marginBottom: 8 }} />
                  <div style={{ height: 12, background: '#f0f0f0', borderRadius: 8, width: '70%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-2)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🔍</div>
            <h3 style={{ fontFamily: 'Syne', fontSize: 22, marginBottom: 8 }}>Nothing found</h3>
            <p>Try a different search or category</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 700 }}>
                {activeCategory === 'all' ? 'All Items' : categories.find(c => c.id === activeCategory)?.name}
                <span style={{ marginLeft: 8, fontSize: 14, fontWeight: 400, color: 'var(--text-2)', fontFamily: 'DM Sans' }}>{filtered.length} items</span>
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
              {filtered.map(product => <ProductCard key={product.id} product={product} onAdd={addToCart} cartItem={cart.find(i => i.product.id === product.id)} onUpdateQty={updateQty} />)}
            </div>
          </>
        )}
      </div>

      {/* CART DRAWER */}
      {cartOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200 }}>
          <div onClick={() => setCartOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
          <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '100%', maxWidth: 420, background: '#fff', boxShadow: '-8px 0 40px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700 }}>Your Cart 🛒</h2>
                <p style={{ color: 'var(--text-2)', fontSize: 13 }}>{cartCount} items</p>
              </div>
              <button onClick={() => setCartOpen(false)} style={{ background: 'var(--surface-3)', border: 'none', width: 36, height: 36, borderRadius: '50%', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-3)' }}>
                  <div style={{ fontSize: 56, marginBottom: 16 }}>🛒</div>
                  <p style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 600, color: 'var(--text-2)' }}>Your cart is empty</p>
                  <p style={{ marginTop: 8 }}>Add some delicious baked goods!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {cart.map(item => (
                    <div key={item.product.id} style={{ display: 'flex', gap: 12, padding: 12, background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)' }}>
                      <img src={item.product.imageUrl} alt={item.product.name} style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{item.product.name}</div>
                        <div style={{ color: 'var(--brand)', fontWeight: 700, fontSize: 14 }}>₹{item.product.price}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                          <button onClick={() => updateQty(item.product.id, item.quantity - 1)} style={{ width: 28, height: 28, borderRadius: '50%', border: '1.5px solid var(--border)', background: '#fff', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                          <span style={{ fontWeight: 700, fontSize: 15, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                          <button onClick={() => updateQty(item.product.id, item.quantity + 1)} style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', background: 'var(--brand)', color: '#fff', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <button onClick={() => removeFromCart(item.product.id)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize: 18, cursor: 'pointer' }}>🗑</button>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>₹{item.product.price * item.quantity}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {cart.length > 0 && (
              <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border)' }}>
                <div style={{ background: 'var(--surface-2)', borderRadius: 12, padding: '16px', marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: 'var(--text-2)', fontSize: 14 }}>
                    <span>Subtotal</span><span>₹{cartTotal}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: 'var(--text-2)', fontSize: 14 }}>
                    <span>Delivery</span><span style={{ color: 'var(--green)' }}>FREE</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 16, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                    <span>Total</span><span>₹{cartTotal}</span>
                  </div>
                </div>
                <a href="/checkout" style={{ display: 'block', background: 'var(--brand)', color: '#fff', textAlign: 'center', padding: '14px', borderRadius: 12, fontWeight: 700, fontSize: 16 }}>
                  Proceed to Checkout →
                </a>
              </div>
            )}
          </div>
        </div>
      )}
      <style>{`@keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.5 } }`}</style>
    </div>
  )
}

function ProductCard({ product, onAdd, cartItem, onUpdateQty }: {
  product: Product, onAdd: (p: Product) => void
  cartItem?: CartItem, onUpdateQty: (id: string, qty: number) => void
}) {
  return (
    <div style={{ background: '#fff', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)', transition: 'all 0.25s', cursor: 'pointer', border: '1px solid var(--border)' }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-sm)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)' }}>
      <div style={{ position: 'relative' }}>
        <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} />
        {product.badge && (
          <span style={{ position: 'absolute', top: 10, left: 10, background: 'var(--brand)', color: '#fff', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{product.badge}</span>
        )}
        {!product.inStock && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-2)' }}>Out of Stock</span>
          </div>
        )}
      </div>
      <div style={{ padding: '14px 16px' }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 4, lineHeight: 1.3 }}>{product.name}</h3>
        <p style={{ color: 'var(--text-2)', fontSize: 12, lineHeight: 1.5, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.description}</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 18, color: 'var(--text)' }}>₹{product.price}</span>
          {cartItem ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--brand)', borderRadius: 50, padding: '4px 12px' }}>
              <button onClick={() => onUpdateQty(product.id, cartItem.quantity - 1)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 700, fontSize: 18, lineHeight: 1 }}>−</button>
              <span style={{ color: '#fff', fontWeight: 700, minWidth: 16, textAlign: 'center' }}>{cartItem.quantity}</span>
              <button onClick={() => onUpdateQty(product.id, cartItem.quantity + 1)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 700, fontSize: 18, lineHeight: 1 }}>+</button>
            </div>
          ) : (
            <button onClick={() => product.inStock && onAdd(product)} disabled={!product.inStock}
              style={{ background: product.inStock ? 'var(--brand)' : 'var(--surface-3)', color: product.inStock ? '#fff' : 'var(--text-3)', border: 'none', borderRadius: 50, width: 36, height: 36, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, transition: 'all 0.2s' }}>
              +
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
