'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@/types/database'

// Dev mode user for bypassing authentication
const DEV_USER: User = {
  id: 'dev-user-id',
  email: 'dev@ahcrm.local',
  full_name: 'Development User',
  role: 'admin',
  avatar_url: null,
  phone: null,
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

interface AuthContextType {
  user: User | null
  loading: boolean
  isDevMode: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

  useEffect(() => {
    const fetchUser = async () => {
      // In dev mode, use the dev user
      if (isDevMode) {
        setUser(DEV_USER)
        setLoading(false)
        return
      }

      const supabase = createClient()

      // Get the authenticated user
      const { data: { user: authUser } } = await supabase.auth.getUser()

      if (authUser) {
        // Fetch the user profile from our users table
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .single()

        setUser(profile)
      }

      setLoading(false)
    }

    fetchUser()

    // Subscribe to auth changes
    if (!isDevMode) {
      const supabase = createClient()
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (session?.user) {
            const { data: profile } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single()
            setUser(profile)
          } else {
            setUser(null)
          }
          setLoading(false)
        }
      )

      return () => {
        subscription.unsubscribe()
      }
    }
  }, [isDevMode])

  const signOut = async () => {
    if (isDevMode) {
      // In dev mode, just clear the user
      setUser(null)
      return
    }

    const supabase = createClient()
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, isDevMode, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
