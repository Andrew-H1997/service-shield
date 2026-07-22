'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'

export default function Dashboard() {
  const router = useRouter()
  const [business, setBusiness] = useState<any>(null)
  const [recentSearches, setRecentSearches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => { loadDashboard() }, [])

  const loadDashboard = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth'); return }
    const { data: biz } = await supabase.from('businesses').select('*').eq('user_id', user.id).single()
    setBusiness(biz)
    if (biz) {
      const thisMonth = new Date().toISOString().slice(0, 7)
      const { data: logs } = await supabase
        .from('search_logs')
        .select('*')
        .eq('business_id', biz.id)
        .eq('month_year', thisMonth)
        .order('created_at', { ascending: false })
        .limit(10)
      setRecentSearches(logs || [])
    }
    setLoading(false)
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim() || !business) return
    const thisMonth = new Date().toISOString().slice(0, 7)
    const searchesUsed = recentSearches.filter(s => s.month_year === thisMonth).length
    if (business.plan === 'starter' && searchesUsed >= 5) {
      alert('You have reached your 5 searches/month limit. Upgrade to Professional for unlimited searches.')
      return
    }
    await supabase.from('search_logs').insert({ business_id: business.id, query: query.trim(), month_year: thisMonth })
    router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>

  const thisMonth = new Date().toISOString().slice(0, 7)
  const searchesUsed = recentSearches.filter(s => s.month_year === thisMonth).length
  const searchLimit = business?.plan === 'starter' ? 5 : '∞'

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', background: '#1a4fa0' }}>
        <Link href="/" style={{ color: '#fff', fontSize: 18, fontWeight: 500, textDecoration: 'none' }}>Service Shield</Link>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>{business?.business_name}</span>
          <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.5)', color: '#fff', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13 }}>Log out</button>
        </div>
      </nav>

      <div style={{ maxWidth: 800, margin: '2rem auto', padding: '0 1rem' }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>
          Welcome back, {business?.owner_first_name || business?.business_name}
        </h1>
        <p style={{ color: '#6b7280', fontSize: 14, marginBottom: '2rem' }}>
          {business?.plan === 'starter' ? `Free plan · ${searchesUsed} of 5 searches used this month` : `${business?.plan} plan · Unlimited searches`}
        </p>

        <form onSubmit={handleSearch} style={{ display: 'flex', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden', marginBottom: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search a customer by name, phone, or email..."
            style={{ flex: 1, border: 'none', outline: 'none', padding: '14px 18px', fontSize: 15 }}
          />
          <button type="submit" style={{ background: '#1a4fa0', color: '#fff', border: 'none', padding: '14px 24px', fontWeight: 500, cursor: 'pointer' }}>Search</button>
        </form>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { label: 'Searches this month', value: `${searchesUsed} / ${searchLimit}` },
            { label: 'Current plan', value: business?.plan?.charAt(0).toUpperCase() + business?.plan?.slice(1) },
            { label: 'Account status', value: business?.verified ? '✓ Verified' : 'Unverified' }
          ].map(stat => (
            <div key={stat.label} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '1.25rem' }}>
              <p style={{ fontSize: 13, color: '#6b7280' }}>{stat.label}</p>
              <p style={{ fontSize: 20, fontWeight: 500, marginTop: 4, color: '#1a4fa0' }}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '1.25rem' }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: '1rem' }}>Recent searches</h2>
          {recentSearches.length === 0 ? (
            <p style={{ fontSize: 14, color: '#9ca3af' }}>No searches yet this month. Use the search bar above to look up a customer.</p>
          ) : recentSearches.map(s => (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
              <Link href={`/search?q=${encodeURIComponent(s.query)}`} style={{ fontSize: 14, color: '#1a4fa0' }}>{s.query}</Link>
              <span style={{ fontSize: 12, color: '#9ca3af' }}>{new Date(s.created_at).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}