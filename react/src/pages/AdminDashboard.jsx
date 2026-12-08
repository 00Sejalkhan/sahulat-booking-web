import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminDashboard() {
  const [providers, setProviders] = useState([])
  const [bookings, setBookings] = useState([])
  const [search, setSearch] = useState('')

  async function load() {
    const { data: p } = await supabase.from('profiles').select('*').eq('role', 'provider')
    setProviders(p || [])
    const { data: b } = await supabase.from('bookings').select('*').order('created_at', { ascending: false })
    setBookings(b || [])
  }

  useEffect(() => { load() }, [])

  async function approve(id, ok) {
    await supabase.from('profiles').update({ status: ok ? 'approved' : 'rejected' }).eq('id', id)
    await supabase.from('providers').update({ status: ok ? 'approved' : 'rejected' }).eq('id', id)
    load()
  }

  const byCat = {}
  const byArea = {}
  bookings.forEach(b => { byCat[b.service_name] = (byCat[b.service_name] || 0) + 1; byArea[b.area] = (byArea[b.area] || 0) + 1 })
  const filtered = bookings.filter(b => b.service_name.toLowerCase().includes(search.toLowerCase()) || b.tracking_number?.includes(search))

  return (
    <div style={{ padding: 20 }}>
      <h1>Admin Dashboard </h1>
      <div style={{ display: 'flex', gap: 15 }}>
        <div style={{ background: 'white', padding: 15, borderRadius: 12 }}><h2>{bookings.length}</h2><p>Total Bookings</p></div>
        <div style={{ background: 'white', padding: 15, borderRadius: 12 }}><h2>{bookings.filter(b => b.status === 'Completed').length}</h2><p>Completed</p></div>
        <div style={{ background: 'white', padding: 15, borderRadius: 12 }}><h2>Rs. {bookings.reduce((s, b) => s + (b.price || 0), 0)}</h2><p>Revenue</p></div>
      </div>
      <p>Per Category: {JSON.stringify(byCat)} | Per Area: {JSON.stringify(byArea)}</p>
      <h2>Providers</h2>
      {providers.map(p => (
        <div key={p.id} style={{ background: 'white', padding: 15, margin: '10px 0' }}>
          {p.full_name} - {p.email} - {p.status} <button onClick={() => approve(p.id, true)}>Approve ✅</button> <button onClick={() => approve(p.id, false)}>Reject ❌</button>
        </div>
      ))}
      <h2>All Bookings</h2>
      <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '100%', padding: 12 }} />
      {filtered.map(b => (
        <div key={b.id} style={{ background: 'white', padding: 10, margin: '5px 0' }}>{b.service_name} - {b.tracking_number} - {b.status} - {b.area}</div>
      ))}
    </div>
  )
}









