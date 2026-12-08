import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  async function getProfile(id) {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single()
    setProfile(data)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null)
      if (data.session?.user) getProfile(data.session.user.id)
      setLoading(false)
    })
    const { data: l } = supabase.auth.onAuthStateChange((_e, s) => {
      setUser(s?.user || null)
      if (s?.user) getProfile(s.user.id)
      else setProfile(null)
    })
    return () => l.subscription.unsubscribe()
  }, [])

  const signUp = async (email, password, full_name, role) => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) return { error }
    if (data.user) await supabase.from('profiles').insert([{ id: data.user.id, email, full_name, role, status: role === 'provider' ? 'pending' : 'approved' }])
    return { error: null }
  }

  const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password })
  const signOut = () => supabase.auth.signOut()

  return <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
