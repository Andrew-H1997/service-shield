'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '../../../lib/supabaseClient'

export default function CustomerProfile() {
  const { id } = useParams()
  const router = useRouter()
  const [customer, setCustomer] = useState<any>(null)
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newReview, setNewReview] = useState({ rating: 5, recommendation: 'recommended', body: '', tags: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { if (id) fetchCustomer() }, [id])

  const fetchCustomer = async () => {
    const { data: cust } = await supabase.from('customers').select('*').eq('id', id).single()
    const { data: revs } = await supabase.from('reviews').select('*, businesses(business_name, industry)').eq('customer_id', id).order('created_at', { ascending: false })
    setCustomer(cust)
    setReviews(revs || [])
    setLoading(false)
  }

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth'); return }
    const { data: biz } = await supabase.from('businesses').select('id').eq('user_id', user.id).single()
    if (!biz) return
    await supabase.from('reviews').insert({
      business_id: biz.id,
      customer_id: id,
      rating: newReview.rating,
      recommendation: newReview.recommendation,
      body: newReview.body,
      tags: newReview.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
    })
    setShowForm(false)
    setNewReview({ rating: 5, recommendation: 'recommended', body: '', tags: '' })
    fetchCustomer()
    setSubmitting(false)
  }

  const stars = (rating: number) => '★'.repeat(rating) + '☆'.repeat(5 - rating)
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 'N/A'
  const inp: React.CSSProperties = { width: '100%', border: '1px solid #e5e7eb', borderRadius: 8, padding: '10px 12px', fontSize: 14, outline: 'none', marginBottom: 12 }

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>
  if (!customer) return <p style={{ padding: '2rem' }}>Customer not found.</p>

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', background: '#1a4fa0' }}>
        <Link href="/" style={{ color: '#fff', fontSize: 18, fontWeight: 500, textDecoration: 'none' }}>Service Shield</Link>
        <Link href="/dashboard" style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, textDecoration: 'none' }}>Dashboard</Link>
      </nav>
      <div style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 500 }}>{customer.full_name}</h1>
              <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>{[customer.city, customer.state].filter(Boolean).join(', ')}</p>
              <p style={{ fontSize: 14, marginTop: 8 }}>⭐ {avgRating} · {reviews.length} reviews</p>
            </div>
            <button onClick={() => setShowForm(!showForm)} style={{ background: '#1a4fa0', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', fontWeight: 500 }}>
              {showForm ? 'Cancel' : '+ Leave a review'}
            </button>
          </div>
        </div>
        {showForm && (
          <form onSubmit={submitReview} style={{ background: '#fff', border: '2px solid #1a4fa0', borderRadius: 12, padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', fontWeight: 500 }}>Leave a review</h3>
            <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 4 }}>Rating</label>
            <select value={newReview.rating} onChange={e => setNewReview({ ...newReview, rating: +e.target.value })} style={{ ...inp }}>
              {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} stars</option>)}
            </select>
            <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 4 }}>Recommendation</label>
            <select value={newReview.recommendation} onChange={e => setNewReview({ ...newReview, recommendation: e.target.value })} style={{ ...inp }}>
              <option value="recommended">Recommended</option>
              <option value="caution">Proceed with caution</option>
              <option value="avoid">Avoid</option>
            </select>
            <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 4 }}>Your review</label>
            <textarea value={newReview.body} onChange={e => setNewReview({ ...newReview, body: e.target.value })} required rows={4} style={{ ...inp, resize: 'vertical' }} />
            <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 4 }}>Tags (comma separated)</label>
            <input value={newReview.tags} onChange={e => setNewReview({ ...newReview, tags: e.target.value })} placeholder="e.g. Late payment, No-show" style={inp} />
            <button type="submit" disabled={submitting} style={{ background: '#1a4fa0', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 500, cursor: 'pointer' }}>
              {submitting ? 'Submitting...' : 'Submit review'}
            </button>
          </form>
        )}
        {reviews.length === 0 ? (
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '2rem', textAlign: 'center' }}>
            <p style={{ fontSize: 15, color: '#6b7280' }}>No reviews yet. Be the first!</p>
          </div>
        ) : reviews.map(r => (
          <div key={r.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1.25rem 1.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div>
                <p style={{ fontSize: 15, fontWeight: 500 }}>{r.businesses?.business_name}</p>
                <p style={{ fontSize: 12, color: '#6b7280' }}>{r.businesses?.industry}</p>
              </div>
              <span style={{ fontSize: 18, color: '#f59e0b' }}>{stars(r.rating)}</span>
            </div>
            <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.6, marginBottom: 10 }}>{r.body}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {r.tags?.map((t: string) => (
                <span key={t} style={{ background: '#f3f4f6', borderRadius: 99, padding: '2px 10px', fontSize: 12, color: '#6b7280' }}>{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
