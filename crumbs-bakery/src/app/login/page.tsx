'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handle = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const url = tab === 'login' ? '/api/auth/login' : '/api/auth/register'
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { toast.error(data.error); return }
    toast.success(tab === 'login' ? 'Welcome back!' : 'Account created!')
    if (data.user.role === 'ADMIN') router.push('/admin')
    else router.push('/')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #FFF0EB 0%, #fff 60%, #FFF8F0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <span style={{ fontSize: 36 }}>🥐</span>
            <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 28, color: 'var(--brand)' }}>Crumbs</span>
          </a>
          <h1 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 700 }}>{tab === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p style={{ color: 'var(--text-2)', marginTop: 6 }}>{tab === 'login' ? 'Login to continue ordering' : 'Join for exclusive deals'}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 20, boxShadow: 'var(--shadow-lg)', padding: 32 }}>
          <div style={{ display: 'flex', background: 'var(--surface-2)', borderRadius: 12, padding: 4, marginBottom: 24 }}>
            {(['login', 'register'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: tab === t ? '#fff' : 'transparent', fontWeight: 700, fontSize: 14, color: tab === t ? 'var(--brand)' : 'var(--text-2)', transition: 'all 0.2s', boxShadow: tab === t ? 'var(--shadow-sm)' : 'none' }}>
                {t === 'login' ? 'Login' : 'Register'}
              </button>
            ))}
          </div>
          <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {tab === 'register' && (
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Full Name</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Jane Doe" required
                  style={{ width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: 12, fontSize: 15, outline: 'none', transition: 'border 0.2s' }}
                  onFocus={e => e.target.style.borderColor = 'var(--brand)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
            )}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Email Address</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required
                style={{ width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: 12, fontSize: 15, outline: 'none', transition: 'border 0.2s' }}
                onFocus={e => e.target.style.borderColor = 'var(--brand)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Password</label>
              <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" required
                style={{ width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: 12, fontSize: 15, outline: 'none', transition: 'border 0.2s' }}
                onFocus={e => e.target.style.borderColor = 'var(--brand)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <button type="submit" disabled={loading} style={{ padding: '14px', background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 16, marginTop: 8, opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}>
              {loading ? 'Please wait...' : tab === 'login' ? 'Login →' : 'Create Account →'}
            </button>
          </form>
          <div style={{ marginTop: 20, padding: 14, background: 'var(--brand-light)', borderRadius: 12, fontSize: 13, color: 'var(--text-2)' }}>
            <strong>Demo Admin:</strong> admin@crumbs.com / admin123
          </div>
        </div>
        <p style={{ textAlign: 'center', marginTop: 16, color: 'var(--text-2)', fontSize: 14 }}>
          <a href="/" style={{ color: 'var(--brand)', fontWeight: 600 }}>← Back to shop</a>
        </p>
      </div>
    </div>
  )
}
