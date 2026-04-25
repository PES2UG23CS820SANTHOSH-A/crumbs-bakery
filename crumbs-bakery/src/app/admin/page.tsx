'use client'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Product, Category, Order } from '@/types'

type Tab = 'products' | 'orders'

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('products')
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', imageUrl: '', badge: '', categoryId: '', inStock: true })

  useEffect(() => {
    checkAuth()
    loadData()
  }, [])

  const checkAuth = async () => {
    const res = await fetch('/api/auth/me')
    const data = await res.json()
    if (!data.user || data.user.role !== 'ADMIN') window.location.href = '/login'
  }

  const loadData = async () => {
    const [p, c, o] = await Promise.all([
      fetch('/api/products').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/orders').then(r => r.json()),
    ])
    setProducts(Array.isArray(p) ? p : [])
    setCategories(Array.isArray(c) ? c : [])
    setOrders(Array.isArray(o) ? o : [])
    setLoading(false)
  }

  const openEdit = (product: Product) => {
    setEditProduct(product)
    setForm({ name: product.name, description: product.description, price: String(product.price), imageUrl: product.imageUrl, badge: product.badge || '', categoryId: product.categoryId, inStock: product.inStock })
    setShowForm(true)
  }

  const openAdd = () => {
    setEditProduct(null)
    setForm({ name: '', description: '', price: '', imageUrl: '', badge: '', categoryId: categories[0]?.id || '', inStock: true })
    setShowForm(true)
  }

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    const method = editProduct ? 'PUT' : 'POST'
    const url = editProduct ? `/api/products/${editProduct.id}` : '/api/products'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) { toast.error('Failed to save product'); return }
    toast.success(editProduct ? 'Product updated!' : 'Product added!')
    setShowForm(false)
    loadData()
  }

  const deleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
    if (!res.ok) { toast.error('Failed to delete'); return }
    toast.success('Product deleted')
    loadData()
  }

  const updateOrderStatus = async (id: string, status: string) => {
    await fetch(`/api/orders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    toast.success('Order updated!')
    loadData()
  }

  const statusColors: Record<string, string> = {
    PENDING: '#F39C12', CONFIRMED: '#3498DB', BAKING: '#9B59B6',
    OUT_FOR_DELIVERY: '#E67E22', DELIVERED: '#2ECC71', CANCELLED: '#E74C3C'
  }
  const statusLabels: Record<string, string> = {
    PENDING: '⏳ Pending', CONFIRMED: '✅ Confirmed', BAKING: '👨‍🍳 Baking',
    OUT_FOR_DELIVERY: '🚴 On the Way', DELIVERED: '✅ Delivered', CANCELLED: '❌ Cancelled'
  }
  const nextStatus: Record<string, string> = {
    PENDING: 'CONFIRMED', CONFIRMED: 'BAKING', BAKING: 'OUT_FOR_DELIVERY', OUT_FOR_DELIVERY: 'DELIVERED'
  }

  const totalRevenue = orders.filter(o => o.status === 'DELIVERED').reduce((s, o) => s + o.total, 0)
  const pendingOrders = orders.filter(o => ['PENDING', 'CONFIRMED', 'BAKING', 'OUT_FOR_DELIVERY'].includes(o.status)).length

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-2)' }}>
      {/* HEADER */}
      <header style={{ background: '#1a1a1a', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 24 }}>🥐</span>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 20, color: '#fff' }}>Crumbs</span>
          <span style={{ background: 'var(--brand)', color: '#fff', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>ADMIN</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <a href="/" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>← View Shop</a>
          <button onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.href = '/login' }}
            style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 14 }}>Logout</button>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total Products', value: products.length, icon: '🧁', color: '#FF6B35' },
            { label: 'Total Orders', value: orders.length, icon: '📦', color: '#3498DB' },
            { label: 'Pending Orders', value: pendingOrders, icon: '⏳', color: '#F39C12' },
            { label: 'Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: '💰', color: '#2ECC71' },
          ].map(stat => (
            <div key={stat.label} style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: 'var(--shadow-sm)', borderLeft: `4px solid ${stat.color}` }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
              <div style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800 }}>{stat.value}</div>
              <div style={{ color: 'var(--text-2)', fontSize: 13, marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* TABS */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {(['products', 'orders'] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: '10px 24px', borderRadius: 12, border: 'none', background: tab === t ? 'var(--brand)' : '#fff', color: tab === t ? '#fff' : 'var(--text)', fontWeight: 700, fontSize: 14, boxShadow: 'var(--shadow-sm)' }}>
              {t === 'products' ? '🧁 Products' : '📦 Orders'}
            </button>
          ))}
        </div>

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 700 }}>Products ({products.length})</h2>
              <button onClick={openAdd} style={{ background: 'var(--brand)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 12, fontWeight: 700, fontSize: 14 }}>+ Add Product</button>
            </div>
            <div style={{ background: '#fff', borderRadius: 16, boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                    {['Product', 'Category', 'Price', 'Badge', 'Stock', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((p, i) => (
                    <tr key={p.id} style={{ borderBottom: i < products.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img src={p.imageUrl} alt={p.name} style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                            <div style={{ color: 'var(--text-3)', fontSize: 12, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.description}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 14 }}>{p.category?.emoji} {p.category?.name}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, fontFamily: 'Syne' }}>₹{p.price}</td>
                      <td style={{ padding: '12px 16px' }}>
                        {p.badge && <span style={{ background: 'var(--brand-light)', color: 'var(--brand)', padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{p.badge}</span>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: p.inStock ? '#EAFAF1' : '#FDEDEC', color: p.inStock ? 'var(--green)' : 'var(--red)' }}>
                          {p.inStock ? '✓ In Stock' : '✗ Out'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button onClick={() => openEdit(p)} style={{ background: 'var(--surface-2)', border: 'none', padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Edit</button>
                          <button onClick={() => deleteProduct(p.id)} style={{ background: '#FDEDEC', color: 'var(--red)', border: 'none', padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div>
            <h2 style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Orders ({orders.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {orders.map(order => (
                <div key={order.id} style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>#{order.id.slice(-8).toUpperCase()}</span>
                        <span style={{ padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: `${statusColors[order.status]}20`, color: statusColors[order.status] }}>
                          {statusLabels[order.status]}
                        </span>
                      </div>
                      <div style={{ color: 'var(--text-2)', fontSize: 13 }}>
                        {order.name} · {order.email} · {order.phone}
                      </div>
                      <div style={{ color: 'var(--text-3)', fontSize: 12, marginTop: 2 }}>{order.address}, {order.city}</div>
                      <div style={{ color: 'var(--text-3)', fontSize: 12 }}>{new Date(order.createdAt).toLocaleString()}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 22 }}>₹{order.total}</div>
                      <div style={{ color: 'var(--text-2)', fontSize: 13 }}>{order.items.length} item(s)</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                    {order.items.map(item => (
                      <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface-2)', padding: '6px 12px', borderRadius: 8 }}>
                        <img src={item.product.imageUrl} alt={item.product.name} style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'cover' }} />
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{item.product.name} ×{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  {nextStatus[order.status] && (
                    <button onClick={() => updateOrderStatus(order.id, nextStatus[order.status])}
                      style={{ background: 'var(--brand)', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: 10, fontWeight: 600, fontSize: 14 }}>
                      Move to: {statusLabels[nextStatus[order.status]]}
                    </button>
                  )}
                  {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                    <button onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                      style={{ marginLeft: 8, background: '#FDEDEC', color: 'var(--red)', border: 'none', padding: '8px 20px', borderRadius: 10, fontWeight: 600, fontSize: 14 }}>
                      Cancel
                    </button>
                  )}
                </div>
              ))}
              {orders.length === 0 && (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-3)' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
                  <p style={{ fontFamily: 'Syne', fontSize: 18, color: 'var(--text-2)' }}>No orders yet</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* PRODUCT FORM MODAL */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={() => setShowForm(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} />
          <div style={{ position: 'relative', background: '#fff', borderRadius: 20, padding: 32, width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700 }}>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'var(--surface-2)', border: 'none', width: 36, height: 36, borderRadius: '50%', fontSize: 18 }}>×</button>
            </div>
            <form onSubmit={saveProduct} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {[['name', 'Product Name', 'Chocolate Lava Cake'], ['imageUrl', 'Image URL', 'https://images.unsplash.com/...'], ['badge', 'Badge (optional)', 'Bestseller, New, Seasonal']].map(([key, label, ph]) => (
                <div key={key}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>{label}</label>
                  <input value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={ph} required={key !== 'badge'}
                    style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 14, outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = 'var(--brand)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the product..." required rows={3}
                  style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 14, outline: 'none', resize: 'none', fontFamily: 'DM Sans' }}
                  onFocus={e => e.target.style.borderColor = 'var(--brand)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Price (₹)</label>
                  <input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="299" required
                    style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 14, outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = 'var(--brand)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Category</label>
                  <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} required
                    style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 14, outline: 'none', background: '#fff' }}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
                  </select>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.inStock} onChange={e => setForm(f => ({ ...f, inStock: e.target.checked }))} style={{ width: 18, height: 18 }} />
                <span style={{ fontWeight: 600 }}>In Stock</span>
              </label>
              {form.imageUrl && (
                <img src={form.imageUrl} alt="Preview" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 12 }} onError={e => (e.target as HTMLImageElement).style.display = 'none'} />
              )}
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: '12px', background: 'var(--surface-2)', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 15 }}>Cancel</button>
                <button type="submit" style={{ flex: 2, padding: '12px', background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 15 }}>
                  {editProduct ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
