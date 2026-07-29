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

  const label: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }
  const inp: React.CSSProperties = { width: '100%', border: '1px solid #d1d5db', borderRadius: 8, padding: '10px 12px', fontSize: 14, outline: 'none', marginBottom: 16, color: '#111' }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <div style={{ flex: 1, background: 'linear-gradient(150deg, #1a4fa0, #3b7de8)', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '2rem' }}>
          <span style={{ fontSize: 22, fontWeight: 600 }}>Service Shield</span>
        </div>
        <h2 style={{ fontSize: 28, fontWeight: 500, marginBottom: '1rem', lineHeight: 1.3 }}>Protect your business before the job starts</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, fontSize: 15 }}>Join thousands of contractors, landlords, and service businesses who screen customers.</p>
      </div>
      <div style={{ flex: 1.2, background: '#f9fafb', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ maxWidth: 440, margin: '0 auto', width: '100%' }}>
          <div style={{ display: 'flex', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden', marginBottom: '2rem', background: '#fff' }}>
            <button onClick={() => setTab('signup')} style={{ flex: 1, padding: '12px', background: tab === 'signup' ? '#1a4fa0' : 'transparent', color: tab === 'signup' ? '#fff' : '#6b7280', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Create account</button>
            <button onClick={() => setTab('login')} style={{ flex: 1, padding: '12px', background: tab === 'login' ? '#1a4fa0' : 'transparent', color: tab === 'login' ? '#fff' : '#6b7280', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Log in</button>
          </div>
          {error && <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', color: '#991b1b', fontSize: 13, marginBottom: '1rem' }}>{error}</div>}
          {tab === 'signup' ? (
            <form onSubmit={handleSignup} style={{ background: '#fff', padding: '2rem', borderRadius: 12, border: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: '1.5rem', color: '#111' }}>Create your free account</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={label}>First name</label>
                  <input style={inp} placeholder="Jane" value={firstName} onChange={e => setFirstName(e.target.value)} required />
                </div>
                <div>
                  <label style={label}>Last name</label>
                  <input style={inp} placeholder="Smith" value={lastName} onChange={e => setLastName(e.target.value)} required />
                </div>
              </div>
              <label style={label}>Business name</label>
              <input style={inp} placeholder="Smith Electrical LLC" value={businessName} onChange={e => setBusinessName(e.target.value)} required />
              <label style={label}>Industry</label>
              <select style={inp} value={industry} onChange={e => setIndustry(e.target.value)} required>
                <option value="">Select your industry...</option>
                <option>Contractor / Trades</option>
                <option>Property Management / Landlord</option>
                <option>Cleaning Services</option>
                <option>Landscaping</option>
                <option>HVAC / Plumbing</option>
                <option>Moving Services</option>
                <option>Other</option>
              </select>
              <label style={label}>Email address</label>
              <input style={inp} type="email" placeholder="jane@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
              <label style={label}>Password</label>
              <input style={inp} type="password" placeholder="At least 8 characters" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
              <button type="submit" style={{ width: '100%', padding: '12px', background: '#1a4fa0', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' }} disabled={loading}>{loading ? 'Creating account...' : 'Create my account'}</button>
            </form>
          ) : (
            <form onSubmit={handleLogin} style={{ background: '#fff', padding: '2rem', borderRadius: 12, border: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: '1.5rem', color: '#111' }}>Welcome back</h3>
              <label style={label}>Email address</label>
              <input style={inp} type="email" placeholder="jane@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
              <label style={label}>Password</label>
              <input style={inp} type="password" placeholder="Your password" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="submit" style={{ width: '100%', padding: '12px', background: '#1a4fa0', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' }} disabled={loading}>{loading ? 'Logging in...' : 'Log in to my account'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
