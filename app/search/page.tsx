'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'

export default function Search() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const q = searchParams.get('q') || ''
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState(q)

  useEffect(() => {
    if (q) fetchResults(q)
  }, [q])

  const fetchResults = async (searchQ: string) => {
    setLoading(true)
    const { data } = await supabase
      .from('customers')
      .select(`*, reviews(rating, recommendation, body, tags, businesses(business_name, industry))`)
      .or(`full_name.ilike.%${searchQ}%,email.ilike.%${searchQ}%,phone.ilike.%${searchQ}%`)
    setResults(data || [])
    setLoading(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const avgRating = (reviews: any[]) =>
    reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 'N/A'

  const topRec = (reviews: any[]) => {
    if (!reviews.length) return null
    const counts: Record<string, number> = {}
    reviews.forEach(r => counts[r.recommendation] = (counts[r.recommendation] || 0) + 1)
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
  }

  const badgeBg = (rec: string) => rec === 'recommended' ? '#dcfce7' : rec === 'avoid' ? '#fee2e2' : '#fef3c7'
  const badgeColor = (rec: string) => rec === 'recommended' ? '#166534' : rec === 'avoid' ? '#991b1b' : '#92400e'
  const badgeLabel = (rec: string) => rec === 'recommended' ? 'Recommended' : rec === 'avoid' ? 'Avoid' : 'Proceed with caution'

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', background: '#1a4fa0' }}>
        <Link href="/" style={{ color: '#fff', fontSize: 18, fontWeight: 500, textDecoration: 'none' }}>Service Shield</Link>
        <Link href="/dashboard" style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, textDecoration: 'none' }}>Dashboard</Link>
      </nav>

      <div style={{ background: '#1a4fa0', padding: '1.5rem 2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', maxWidth: 560, margin: '0 auto', background: '#fff', borderRadius: 10, overflow: 'hidden' }}>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, phone, or email..." style={{ flex: 1, border: 'none', outline: 'none', padding: '12px 16px', fontSize: 15 }} />
          <button type="submit" style={{ background: '#1a4fa0', color: '#fff', border: 'none', padding: '12px 20px', cursor: 'pointer', fontWeight: 500 }}>Search</button>
        </form>
      </div>

      <div style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
        {loading ? (
          <p style={{ color: '#6b7280' }}>Searching...</p>
        ) : (
          <>
            <p style={{ fontSize: 14, color: '#6b7280', marginBottom: '1rem' }}>
              {results.length} result{results.length !== 1 ? 's' : ''} for "{q}"
            </p>
            {results.length === 0 ? (
              <div style'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'

export default function Search() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const q = searchParams.get('q') || ''
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState(q)

  useEffect(() => {
    if (q) fetchResults(q)
  }, [q])

  const fetchResults = async (searchQ: string) => {
    setLoading(true)
    const { data } = await supabase
      .from('customers')
      .select(`*, reviews(rating, recommendation, body, tags, businesses(business_name, industry))`)
      .or(`full_name.ilike.%${searchQ}%,email.ilike.%${searchQ}%,phone.ilike.%${searchQ}%`)
    setResults(data || [])
    setLoading(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const avgRating = (reviews: any[]) =>
    reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 'N/A'

  const topRec = (reviews: any[]) => {
    if (!reviews.length) return null
    const counts: Record<string, number> = {}
    reviews.forEach(r => counts[r.recommendation] = (counts[r.recommendation] || 0) + 1)
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
  }

  const badgeBg = (rec: string) => rec === 'recommended' ? '#dcfce7' : rec === 'avoid' ? '#fee2e2' : '#fef3c7'
  const badgeColor = (rec: string) => rec === 'recommended' ? '#166534' : rec === 'avoid' ? '#991b1b' : '#92400e'
  const badgeLabel = (rec: string) => rec === 'recommended' ? 'Recommended' : rec === 'avoid' ? 'Avoid' : 'Proceed with caution'

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', background: '#1a4fa0' }}>
        <Link href="/" style={{ color: '#fff', fontSize: 18, fontWeight: 500, textDecoration: 'none' }}>Service Shield</Link>
        <Link href="/dashboard" style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, textDecoration: 'none' }}>Dashboard</Link>
      </nav>

      <div style={{ background: '#1a4fa0', padding: '1.5rem 2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', maxWidth: 560, margin: '0 auto', background: '#fff', borderRadius: 10, overflow: 'hidden' }}>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, phone, or email..." style={{ flex: 1, border: 'none', outline: 'none', padding: '12px 16px', fontSize: 15 }} />
          <button type="submit" style={{ background: '#1a4fa0', color: '#fff', border: 'none', padding: '12px 20px', cursor: 'pointer', fontWeight: 500 }}>Search</button>
        </form>
      </div>

      <div style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
        {loading ? (
          <p style={{ color: '#6b7280' }}>Searching...</p>
        ) : (
          <>
            <p style={{ fontSize: 14, color: '#6b7280', marginBottom: '1rem' }}>
              {results.length} result{results.length !== 1 ? 's' : ''} for "{q}"
            </p>
            {results.length === 0 ? (
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '2rem', textAlign: 'center' }}>
                <p style={{ fontSize: 16, fontWeight: 500, marginBottom: 8 }}>No results found</p>
                <p style={{ fontSize: 14, color: '#6b7280' }}>This customer has no reviews yet. Be the first to leave one.</p>
              </div>
            ) : results.map(c => (
              <Link href={`/customer/${c.id}`} key={c.id} style={{ display: 'block', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1.25rem 1.5rem', marginBottom: '1rem', textDecoration: 'none', color: 'inherit' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 500 }}>{c.full_name}</h3>
                    <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                      {[c.city, c.state].filter(Boolean).join(', ')} {c.email && `· ${c.email}`}
                    </p>
                  </div>
                  {topRec(c.reviews) && (
                    <span style={{ background: badgeBg(topRec(c.reviews)!), color: badgeColor(topRec(c.reviews)!), fontSize: 12, padding: '4px 12px', borderRadius: 99, fontWeight: 500 }}>
                      {badgeLabel(topRec(c.reviews)!)}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 13, color: '#6b7280', marginTop: 8 }}>
                  ⭐ {avgRating(c.reviews)} · {c.reviews.length} review{c.reviews.length !== 1 ? 's' : ''}
                </p>
              </Link>
            ))}
          </>={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '2rem', textAlign: 'center' }}>
                <p style={{ fontSize: 16, fontWeight: 500, marginBottom: 8 }}>No results found</p>
                <p style={{ fontSize: 14, color: '#6b7280' }}>This customer has no reviews yet. Be the first to leave one.</p>
              </div>
            ) : results.map(c => (
              <Link href={`/customer/${c.id}`} key={c.id} style={{ display: 'block', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1.25rem 1.5rem', marginBottom: '1rem', textDecoration: 'none', color: 'inherit' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 500 }}>{c.full_name}</h3>
                    <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                      {[c.city, c.state].filter(Boolean).join(', ')} {c.email && `· ${c.email}`}
                    </p>
                  </div>
                  {topRec(c.reviews) && (
                    <span style={{ background: badgeBg(topRec(c.reviews)!), color: badgeColor(topRec(c.reviews)!), fontSize: 12, padding: '4px 12px', borderRadius: 99, fontWeight: 500 }}>
                      {badgeLabel(topRec(c.reviews)!)}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 13, color: '#6b7280', marginTop: 8 }}>
                  ⭐ {avgRating(c.reviews)} · {c.reviews.length} review{c.reviews.length !== 1 ? 's' : ''}
                </p>
              </Link>
            ))}
          </>