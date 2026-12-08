import { useEffect, useState } from 'react'
// import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const SERVICES = [
  { name: 'Plumber', price: 1900, icon: '🔧' },
  { name: 'Electrician', price: 2000, icon: '⚡' },
  { name: 'Beautician', price: 2500, icon: '' },
  { name: 'Home Cleaning', price: 2500, icon: '' }
]

export default function CustomerDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [area, setArea] = useState('Liaquatabad ')

  async function loadBookings() {
    const { data } = await supabase.from('bookings').select('*').eq('customer_id', user?.id).order('created_at', { ascending: false })
    setBookings(data || [])
  }

  useEffect(() => {
    if (user) loadBookings()
  }, [user])

  async function bookNow(s) {
    const tracking = `SH-2026-${Math.floor(1000 + Math.random() * 9000)}`
    const { error } = await supabase.from('bookings').insert([{ customer_id: user.id, service_name: s.name, area, price: s.price, status: 'Pending', tracking_number: tracking, date: new Date().toISOString().split('T')[0] }])
    if (error) alert(error.message)
    else { alert(`Book ho gaya  Tracking: ${tracking}`); loadBookings() }
  }

  async function giveRating(id, rating) {
    await supabase.from('bookings').update({ rating }).eq('id', id)
    alert('Thanks'); loadBookings()
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Customer Dashboard </h1>
      <p>Area: <select value={area} onChange={e => setArea(e.target.value)}><option>liaquatabad</option><option>Clifton</option><option>DHA</option><option>North Nazimabad</option></select></p>
      <h2 style={{ marginTop: 20 }}>Book Karen</h2>
      <div style={{ display: 'flex', gap: 15, flexWrap: 'wrap' }}>
        {SERVICES.map(s => (
          <div key={s.name} style={{ background: 'white', padding: 15, borderRadius: 12, minWidth: 150 }}>
            <div style={{ fontSize: 30 }}>{s.icon}</div>
            <h3>{s.name}</h3><p>Rs. {s.price}</p>
            <button onClick={() => bookNow(s)} style={{ padding: 8, background: '#a89fee', color: 'white', border: 'none', borderRadius: 8 }}>Book Now</button>
          </div>
        ))}
      </div>
      <h2 style={{ marginTop: 20 }}>My Bookings</h2>
      {bookings.map(b => (
        <div key={b.id} style={{ background: 'white', padding: 15, borderRadius: 12, margin: '10px 0' }}>
          <b>{b.service_name}</b> | {b.tracking_number} | {b.area} | <b>{b.status}</b> | Rs. {b.price}
          {b.status === 'Completed' && !b.rating && <div>{[1, 2, 3, 4, 5].map(star => <button key={star} onClick={() => giveRating(b.id, star)}>⭐{star}</button>)}</div>}
          {b.rating && <p>Rating: {'⭐'.repeat(b.rating)}</p>}
        </div>
      ))}
    </div>
  )
}

