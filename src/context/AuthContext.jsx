import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext()
const profileTableCandidates = ['profiles', 'users']
let cachedProfileTable = null

const isMissingTableError = (error) => error?.code === 'PGRST205'

const resolveProfileTable = async () => {
  if (cachedProfileTable !== null) {
    return cachedProfileTable || null
  }

  for (const tableName of profileTableCandidates) {
    const { error } = await supabase.from(tableName).select('id').limit(1)

    if (!error) {
      cachedProfileTable = tableName
      return tableName
    }

    if (!isMissingTableError(error)) {
      throw error
    }
  }

  cachedProfileTable = ''
  return null
}

const buildFallbackUser = (authUser) => {
  const email = authUser?.email || ''
  const metadata = authUser?.user_metadata || {}
  const displayName = metadata.name || email.split('@')[0] || 'User'

  return {
    id: authUser?.id,
    name: displayName,
    email,
    role: metadata.role || 'student',
    student_id: metadata.student_id || metadata.studentId || null,
    department: metadata.department || null,
  }
}

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)


  const resolveUser = async (authUser) => {

    if (!authUser) return null

    try {
      const tableName = await resolveProfileTable()

      if (tableName) {
        const { data, error } = await supabase
          .from(tableName)
          .select('id, name, email, role, student_id, department')
          .eq('id', authUser.id)
          .maybeSingle()

        if (error) throw error

        if (data) return data
      }
    } catch (err) {
      console.log('Profile fetch failed:', err)
    }

    return buildFallbackUser(authUser)

  }


  useEffect(() => {
  let isMounted = true

  const getSession = async () => {

    const { data, error } = await supabase.auth.getSession()

    if (!isMounted) return

    if (error) {
      console.log("Session error:", error)
      setUser(null)
      setLoading(false)
      return
    }

    const authUser = data?.session?.user || null

  const resolvedUser = await resolveUser(authUser)

  if (!isMounted) return

    setUser(resolvedUser)
    setLoading(false)

  }

  getSession()

  const { data: listener } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      const authUser = session?.user || null

      // Run follow-up reads outside the auth callback to avoid lock contention.
      Promise.resolve().then(async () => {
        const resolvedUser = await resolveUser(authUser)

        if (!isMounted) return

        setUser(resolvedUser)
        setLoading(false)
      })

    }
  )

  return () => {
    isMounted = false
    listener.subscription.unsubscribe()
  }

}, [])


  const login = async (email, password) => {

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password
    })

    if (error) throw error

    const authUser = data?.user || data?.session?.user || null

    const signedInUser = await resolveUser(authUser)

    setUser(signedInUser)

  }


  const signup = async (userData) => {

    const { data, error } = await supabase.auth.signUp({

      email: userData.email,
      password: userData.password,

      options: {
        data: {
          role: userData.role || 'student',
          name: userData.name,
          student_id: userData.student_id || userData.studentId || null,
          department: userData.department || null,
        }
      }

    })

    if (error) throw error


    if (data.user) {

      const profilePayload = {
        id: data.user.id,
        name: userData.name,
        email: userData.email,
        role: userData.role || 'student',
        student_id: userData.student_id || userData.studentId || null,
        department: userData.department || null
      }

      const tableName = await resolveProfileTable()

      if (tableName) {
        const { error: profileError } = await supabase
          .from(tableName)
          .upsert([profilePayload])

        if (profileError) {
          throw profileError
        }
      } else {
        // Profile table is optional because we keep role/name in auth metadata.
        console.warn('No profile table found; using auth metadata as source of truth.')
      }

    }

  }


  const logout = async () => {

    await supabase.auth.signOut()
    setUser(null)

  }


  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )

}