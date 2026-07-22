'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Home() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', background: '#1a4fa0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
            <path d="M16 2L4 7v9c0 6.6 5.2 12.7 12 14.3C22.8 28.7 28 22.6 28 16V7L16 2z" fill="rgba(255,255,255,0.2)" stroke="#fff" strokeWidth="1.5"/>
            <path d="M11 16l3.5 3.5L21 12" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ color: '#fff', fontSize: 20, fontWeight: 500 }}>Service Shield</span>
        </div>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <Link href="/auth" style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Log in</Link>
          <Link href="/auth" style={{ background: '#fff', color: '#1a4fa0', borderRadius: 8, padding: '8px 18px', fontSize: 14, fontWeight: 500 }}>Get started free</Link>
        </div>
      </nav>

      <div style={{ background: 'linear-gradient(135deg, #1a4fa0, #3b7de8)', padding: '5rem 2rem 4rem', textAlign: 'center', color: '#fff' }}>
        <h1 style={{ fontSize: 42, fontWeight: 500, maxWidth: 600, margin: '0 auto 1rem', lineHeight: 1.2 }}>
          Know your customer before you show up
        </h1>
        <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.85)', maxWidth: 500, margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
          The review platform built for businesses. Search any customer history and protect your business.
        </p>
        <form onSubmit={handleSearch} style={{ display: 'flex', maxWidth: 520, margin: '0 auto', background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by name, phone, or email..."
            style={{ flex: 1, border: 'none', outline: 'none', padding: '14px 18px', fontSize: 15 }}
          />
          <button type="submit" style={{ background: '#1a4fa0', color: '#fff', border: 'none', padding: '14px 24px', fontSize: 15, fontWeight: 500, cursor: 'pointer' }}>
            Search customer
          </button>
        </form>
        <p style={{ marginTop: '1.5rem', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
          Trusted by 4,200+ contractors, landlords, and service businesses
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', padding: '2rem', background: '#f9fafb', flexWrap: 'wrap' }}>
        {[
          { num: '42,000+', label: 'Customer reviews' },
          { num: '4,200+', label: 'Businesses registered' },
          { num: '98%', label: 'Say it saved them a problem' },
          { num: '17', label: 'Industries covered' }
        ].map(s => (
          <div key={s.label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 26, fontWeight: 500, color: '#1a4fa0' }}>{s.num}</div>
            <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}