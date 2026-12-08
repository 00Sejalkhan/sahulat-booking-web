import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('customer')
  const [isLogin, setIsLogin] = useState(true)
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (isLogin) {
      const { error } = await signIn(email, password)
      if (error) alert(error.message)
      else navigate('/customer')
    } else {
      const { error } = await signUp(email, password, name, role)
      if (error) alert(error.message)
      else { alert('Account ban gaya Ab Login karo'); setIsLogin(true) }
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '50px auto', background: 'white', padding: 30, borderRadius: 12 }}>
      <h2>{isLogin ? 'Login' : 'Signup'}</h2>
      <form onSubmit={handleSubmit}>
        {!isLogin && <input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required style={{ width: '100%', padding: 12, margin: '10px 0' }} />}
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: 12, margin: '10px 0' }} />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: 12, margin: '10px 0' }} />
        {!isLogin && <select value={role} onChange={e => setRole(e.target.value)} style={{ width: '100%', padding: 12 }}><option value="customer">Customer</option><option value="provider">Provider</option></select>}
        <button type="submit" style={{ width: '100%', padding: 12, background: '#6c5ce7', color: 'white', border: 'none', marginTop: 10 }}>{isLogin ? 'Login' : 'Signup'}</button>
      </form>
      <p onClick={() => setIsLogin(!isLogin)} style={{ cursor: 'pointer', color: 'blue', marginTop: 10 }}>{isLogin ? 'Naya account banao' : 'Login karo'}</p>
    </div>
  )
}