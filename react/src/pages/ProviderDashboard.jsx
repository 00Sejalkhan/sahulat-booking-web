import { useEffect, useState } from 'react'
// import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function ProviderDashboard() {
  const { user, profile } = useAuth()
  const [jobs, setJobs] = useState([])
  const [service, setService] = useState('Plumber')
  const [area, setArea] = useState('liaquatabad')

  async function loadJobs() {
    const { data } = await supabase.from('bookings').select('*').order('created_at', { ascending: false })
    setJobs(data || [])
  }

  useEffect(() => { loadJobs() }, [])

  async function saveProfile(e) {
    e.preventDefault()
    await supabase.from('providers').upsert([{ id: user.id, service, area, price_range: '1000-2000', status: 'pending' }])
    alert('Profile save ho gaya Admin approve karega.')
  }

  async function updateStatus(id, status) {
    await supabase.from('bookings').update({ status }).eq('id', id)
    loadJobs()
  }

  async function uploadDoc(e, id) {
    const file = e.target.files[0]
    if (!file) return
    const fileName = `${id}-${file.name}`
    const { error } = await supabase.storage.from('documents').upload(fileName, file)
    if (error) alert(error.message)
    else {
      const { data } = supabase.storage.from('documents').getPublicUrl(fileName)
      await supabase.from('bookings').update({ document_url: data.publicUrl }).eq('id', id)
      alert('Upload ho gaya!'); loadJobs()
    }
  }

  if (profile?.status === 'pending') return (
    <div style={{ padding: 20 }}>
      <h1> Pending...</h1>
      <p> wait for Admin approval </p>
      <form onSubmit={saveProfile}>
        <select value={service} onChange={e => setService(e.target.value)}><option>Plumber</option><option>Electrician</option><option>Beautician</option></select>
        <input value={area} onChange={e => setArea(e.target.value)} />
        <button>Save Profile</button>
      </form>
    </div>
  )

  return (
    <div style={{ padding: 20 }}>
      <h1>Provider Dashboard </h1>
      <form onSubmit={saveProfile}>
        <select value={service} onChange={e => setService(e.target.value)}><option>Plumber</option><option>Electrician</option><option>Beautician</option></select>
        <button>Update Profile</button>
      </form>
      <h2>My Jobs</h2>
      {jobs.map(j => (
        <div key={j.id} style={{ background: 'white', padding: 15, borderRadius: 12, margin: '10px 0' }}>
          {j.service_name} - {j.tracking_number} - {j.area} - <b>{j.status}</b><br />
          <input type="file" onChange={e => uploadDoc(e, j.id)} />
          {j.document_url && <a href={j.document_url} target="_blank">📄 Doc Dekho</a>}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button onClick={() => updateStatus(j.id, 'Accepted')}>Accept</button>
            <button onClick={() => updateStatus(j.id, 'Rejected')}>Reject</button>
            <button onClick={() => updateStatus(j.id, 'In Progress')}>In Progress</button>
            <button onClick={() => updateStatus(j.id, 'Completed')}>Completed </button>
          </div>
        </div>
      ))}
    </div>
  )
}






















