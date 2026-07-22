'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabaseClient'

export default function Auth() {
  const router = useRouter()
  const [tab, setTab] = useState<'login' | 'signup'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [industry, setIndustry] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data, error: signupError } = await supabase.auth.signUp({ email, password })
    if (signupError) { setError(signupError.message); setLoading(false); return }
    if (data.user) {
      await supabase.from('businesses').insert({
        user_id: data.user.id,
        email,
        business_name: businessName,
        owner_first_name: firstName,
        owner_last_name: lastName,
        industry,
        plan: 'starter'
      })
      router.push('/dashboard')
    }
    setLoading(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    if (loginError) { setError(loginError.message); setLoading(false); return }
    router.push('/dashboard')
    setLoading(false)
  }

  const input: React.CSSProperties = { border: '1px solid #e5e7eb', borderRadius: 8, padding: '10px 12px', fontSize: 14, outline: 'none', width: '100%', marginBottom: 12 }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <div style={{ flex: 1, background: 'linear-gradient(150deg, #1a4fa0, #3b7de8)', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', color: '#fff' }}>
        <h2 style={{ fontSize: 28, fontWeight: 500, marginBottom: '1rem' }}>Protect your business before the job starts</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.7 }}>
          Join thousands of contractors, landlords, and service businesses who screen customers with Service Shield.
        </p>
      </div>

      <div style={{ flex: 1.2, background: '#fff', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 520 }}>
        <div style={{ display: 'flex', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden', marginBottom: '1.5rem' }}>
          <button onClick={() => setTab('signup')} style={{ flex: 1, padding: 10, background: tab === 'signup' ? '#1a4fa0' : 'transparent', color: tab === 'signup' ? '#fff' : '#6b7280', border: 'none', fontWeight: 500, cursor: 'pointer', fontSize: 14 }}>Create account</button>
          <button onClick={() => setTab('login')} style={{ flex: 1, padding: 10, background: tab === 'login' ? '#1a4fa0' : 'transparent', color: tab === 'login' ? '#fff' : '#6b7280', border: 'none', fontWeight: 500, cursor: 'pointer', fontSize: 14 }}>Log in</button>
        </div>

        {error && <p style={{ color: '#dc2626', fontSize: 13, marginBottom: '1rem' }}>{error}</p>}

        {tab === 'signup' ? (
          <form onSubmit={handleSignup}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <input style={{ ...input, marginBottom: 0 }} placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} required />
              <input style={{ ...input, marginBottom: 0 }} placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} required />
            </div>
            <input style={input} placeholder="Business name" value={businessName} onChange={e => setBusinessName(e.target.value)} required />
            <select style={input} value={industry} onChange={e => setIndustry(e.target.value)} required>
              <option value="">Select industry...</option>
              <option>Contractor / Trades</option>
              <option>Property Management / Landlord</option>
              <option>Cleaning Services</option>
              <option>Landscaping</option>
              <option>HVAC / Plumbing</option>
              <option>Moving Services</option>
              <option>Other</option>
            </select>
            <input style={input} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required />
            <input style={input} type="password" placeholder="Password (8+ characters)" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
            <button type="submit" style={{ width: '100%', padding: 11, background: '#1a4fa0', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 500, cursor: 'pointer' }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create my account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin}>
            <input style={input} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required />
            <input style={input} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
            <button type="submit" style={{ width: '100%', padding: 11, background: '#1a4fa0', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 500, cursor: 'pointer' }} disabled={loading}>
              {loading ? 'Logging in...' : 'Log in to my account'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}