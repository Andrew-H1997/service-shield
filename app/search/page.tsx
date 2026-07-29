'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'

function SearchResults() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const q = searchParams.get('q') || ''
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState(q)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newCustomer, setNewCustomer] = useState({ full_name: q, email: '', phone: '', city: '', state: '' })
  const [review, setReview] = useState({ rating: 5, recommendation: 'recommended', body: '', tags: '' })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => { if (q) { fetchResults(q); setNewCustomer(c => ({ ...c, full_name: q })) } }, [q])

  const fetchResults = async (searchQ: string) => {
    setLoading(true)
    const { data } = await supabase
      .from('customers')
      .select('*, reviews(rating, recommendation, body, tags, businesses(business_name, industry))')
      .or(`full_name.ilike.%${searchQ}%,email.ilike.%${searchQ}%,phone.ilike.%${searchQ}%`)
    setResults(data || [])
    setLoading(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const handleAddAndReview = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth'); return }
    const { data: biz } = await supabase.from('businesses').select('id').eq('user_id', user.id).single()
    if (!biz) { setSubmitting(false); return }
    const { data: cust } = await supabase.from('customers').insert({
      full_name: newCustomer.full_name,
      email: newCustomer.email,
      phone: newCustomer.phone,
      city: newCustomer.city,
      state: newCustomer.state
    }).select().single()
    if (!cust) { setSubmitting(false); return }
    await supabase.from('reviews').insert({
      business_id: biz.id,
      customer_id: cust.id,
      rating: review.rating,
      recommendation: review.recommendation,
      body: review.body,
      tags: review.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
    })
    setSuccess(true)
    setSubmitting(false)
    setTimeout(() => router.push(`/customer/${cust.id}`), 1500)
  }

  const avgRating = (reviews: any[]) =>
    reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 'N/A'

  const topRec = (reviews: any[]) => {
    if (!reviews.length) return null
    const counts: Record<string, number> = {}
    reviews.forEach(r => { counts[r.recommendation] = (counts[r.recommendation] || 0) + 1 })
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
  }

  const badgeBg = (rec: string) => rec === 'recommended' ? '#dcfce7' : rec === 'avoid' ? '#fee2e2' : '#fef3c7'
  const badgeColor = (rec: string) => rec === 'recommended' ? '#166534' : rec === 'avoid' ? '#991b1b' : '#92400e'
  const badgeLabel = (rec: string) => rec === 'recommended' ? 'Recommended' : rec === 'avoid' ? 'Avoid' : 'Proceed with caution'
  const inp: React.CSSProperties = { width: '100%', border: '1px solid #d1d5db', borderRadius: 8, padding: '10px 12px', fontSize: 14, outline: 'none', marginBottom: 12 }
  const label: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 4 }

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
          <div>
            <p style={{ fontSize: 14, color: '#6b7280', marginBottom: '1rem' }}>{results.length} result{results.length !== 1 ? 's' : ''} for &quot;{q}&quot;</p>
            {results.length === 0 ? (
              <div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '2rem', textAlign: 'center', marginBottom: '1rem' }}>
                  <p style={{ fontSize: 16, fontWeight: 500, marginBottom: 8 }}>No results found for &quot;{q}&quot;</p>
                  <p style={{ fontSize: 14, color: '#6b7280', marginBottom: '1.5rem' }}>This customer has no reviews yet. Be the first to add them and leave a review.</p>
                  <button onClick={() => setShowAddForm(!showAddForm)} style={{ background: '#1a4fa0', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                    {showAddForm ? 'Cancel' : '+ Add customer & leave a review'}
                  </button>
                </div>
                {showAddForm && !success && (
                  <form onSubmit={handleAddAndReview} style={{ background: '#fff', border: '2px solid #1a4fa0', borderRadius: 12, padding: '1.5rem' }}>
                    <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: '1.25rem' }}>Add customer details</h3>
                    <label style={label}>Full name *</label>
                    <input style={inp} value={newCustomer.full_name} onChange={e => setNewCustomer({ ...newCustomer, full_name: e.target.value })} required placeholder="John Smith" />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label style={label}>Email</label>
                        <input style={inp} type="email" value={newCustomer.email} onChange={e => setNewCustomer({ ...newCustomer, email: e.target.value })} placeholder="john@email.com" />
                      </div>
                      <div>
                        <label style={label}>Phone</label>
                        <input style={inp} value={newCustomer.phone} onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })} placeholder="555-123-4567" />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label style={label}>City</label>
                        <input style={inp} value={newCustomer.city} onChange={e => setNewCustomer({ ...newCustomer, city: e.target.value })} placeholder="Columbus" />
                      </div>
                      <div>
                        <label style={label}>State</label>
                        <input style={inp} value={newCustomer.state} onChange={e => setNewCustomer({ ...newCustomer, state: e.target.value })} placeholder="OH" />
                      </div>
                    </div>
                    <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '1rem 0' }} />
                    <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: '1.25rem' }}>Your review</h3>
                    <label style={label}>Rating</label>
                    <select style={inp} value={review.rating} onChange={e => setReview({ ...review, rating: +e.target.value })}>
                      {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} star{n !== 1 ? 's' : ''}</option>)}
                    </select>
                    <label style={label}>Recommendation</label>
                    <select style={inp} value={review.recommendation} onChange={e => setReview({ ...review, recommendation: e.target.value })}>
                      <option value="recommended">Recommended</option>
                      <option value="caution">Proceed with caution</option>
                      <option value="avoid">Avoid</option>
                    </select>
                    <label style={label}>Review *</label>
                    <textarea value={review.body} onChange={e => setReview({ ...review, body: e.target.value })} required rows={4} style={{ ...inp, resize: 'vertical' }} placeholder="Describe your experience with this customer..." />
                    <label style={label}>Tags (comma separated)</label>
                    <input style={inp} value={review.tags} onChange={e => setReview({ ...review, tags: e.target.value })} placeholder="e.g. Late payment, No-show, Great client" />
                    <button type="submit" disabled={submitting} style={{ width: '100%', padding: '12px', background: '#1a4fa0', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
                      {submitting ? 'Submitting...' : 'Add customer & submit review'}
                    </button>
                  </form>
                )}
                {success && (
                  <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 12, padding: '1.5rem', textAlign: 'center' }}>
                    <p style={{ fontSize: 16, fontWeight: 600, color: '#166534' }}>✓ Customer added and review submitted! Redirecting...</p>
                  </div>
                )}
              </div>
            ) : results.map(c => (
              <Link href={`/customer/${c.id}`} key={c.id} style={{ display: 'block', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1.25rem 1.5rem', marginBottom: '1rem', textDecoration: 'none', color: 'inherit' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 500 }}>{c.full_name}</h3>
                    <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{[c.city, c.state].filter(Boolean).join(', ')}</p>
                  </div>
                  {topRec(c.reviews) && (
                    <span style={{ background: badgeBg(topRec(c.reviews)!), color: badgeColor(topRec(c.reviews)!), fontSize: 12, padding: '4px 12px', borderRadius: 99, fontWeight: 500 }}>
                      {badgeLabel(topRec(c.reviews)!)}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 13, color: '#6b7280', marginTop: 8 }}>⭐ {avgRating(c.reviews)} · {c.reviews.length} review{c.reviews.length !== 1 ? 's' : ''}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Search() {
  return (
    <Suspense fallback={<p style={{ padding: '2rem' }}>Loading...</p>}>
      <SearchResults />
    </Suspense>
  )
}
