'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { CartItem } from '@/types'

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', city: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [orderId, setOrderId] = useState('')
  const router = useRouter()

  useEffect(() => {
    const saved = localStorage.getItem('cart')
    if (saved) setCart(JSON.parse(saved))
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.user) setForm(f => ({ ...f, name: d.user.name, email: d.user.email }))
    })
  }, [])

  const total = cart.reduce((s, i) => s + i.product.price * i.quantity, 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (cart.length === 0) { toast.error('Your cart is empty!'); return }
    setLoading(true)
    const items = cart.map(i => ({ productId: i.product.id, quantity: i.quantity, price: i.product.price }))
    const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, items }) })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { toast.error('Order failed. Please try again.'); return }
    localStorage.removeItem('cart')
    setOrderId(data.id)
    setSuccess(true)
  }

  if (success) return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: 48, maxWidth: 480, width: '100%', textAlign: 'center', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>🎉</div>
        <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Order Placed!</h1>
        <p style={{ color: 'var(--text-2)', marginBottom: 4 }}>Your baked goods are being prepared with love.</p>
        <p style={{ color: 'var(--text-3)', fontSize: 13, marginBottom: 24 }}>Order ID: <strong style={{ color: 'var(--text)' }}>#{orderId.slice(-8).toUpperCase()}</strong></p>
        <div style={{ background: 'var(--brand-light)', borderRadius: 12, padding: 16, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <span style={{ fontSize: 20 }}>🕐</span>
            <span style={{ fontWeight: 600 }}>Estimated delivery: 25-35 minutes</span>
          </div>
        </div>
        <a href="/" style={{ display: 'block', background: 'var(--brand)', color: '#fff', padding: '14px 28px', borderRadius: 12, fontWeight: 700, fontSize: 16 }}>Continue Shopping</a>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-2)' }}>
      <header style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <a href="/" style={{ fontSize: 22 }}>🥐</a>
        <h1 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700 }}>Checkout</h1>
      </header>
      <div className="container" style={{ padding: '32px 20px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: 24, alignItems: 'start' }}>
        {/* FORM */}
        <div style={{ background: '#fff', borderRadius: 20, padding: 32, boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Delivery Details</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[['name', 'Full Name', 'Jane Doe', 'text'], ['email', 'Email', 'you@example.com', 'email'], ['phone', 'Phone', '+91 98765 43210', 'tel'], ['city', 'City', 'Mumbai', 'text']].map(([key, label, ph, type]) => (
                <div key={key}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>{label}</label>
                  <input type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={ph} required
                    style={{ width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: 12, fontSize: 15, outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = 'var(--brand)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              ))}
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Delivery Address</label>
              <textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Flat 4B, Maple Heights, MG Road..." required rows={3}
                style={{ width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: 12, fontSize: 15, outline: 'none', resize: 'none', fontFamily: 'DM Sans' }}
                onFocus={e => e.target.style.borderColor = 'var(--brand)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <div style={{ padding: 16, background: 'var(--surface-2)', borderRadius: 12 }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>💳 Payment on Delivery</div>
              <p style={{ color: 'var(--text-2)', fontSize: 13 }}>Pay with cash or UPI when your order arrives. No online payment needed.</p>
            </div>
            <button type="submit" disabled={loading || cart.length === 0}
              style={{ padding: '16px', background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 14, fontWeight: 700, fontSize: 17, opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Placing Order...' : `Place Order · ₹${total}`}
            </button>
          </form>
        </div>
        {/* ORDER SUMMARY */}
        <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: 'var(--shadow-sm)', position: 'sticky', top: 20 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Order Summary</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
            {cart.map(item => (
              <div key={item.product.id} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <img src={item.product.imageUrl} alt={item.product.name} style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{item.product.name}</div>
                  <div style={{ color: 'var(--text-2)', fontSize: 12 }}>×{item.quantity}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>₹{item.product.price * item.quantity}</div>
              </div>
            ))}
          </div>
          {cart.length === 0 && <p style={{ color: 'var(--text-3)', textAlign: 'center', padding: '20px 0' }}>Cart is empty</p>}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: 'var(--text-2)', fontSize: 14 }}>
              <span>Subtotal</span><span>₹{total}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: 'var(--text-2)', fontSize: 14 }}>
              <span>Delivery</span><span style={{ color: 'var(--green)', fontWeight: 600 }}>FREE</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18, fontFamily: 'Syne' }}>
              <span>Total</span><span>₹{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
