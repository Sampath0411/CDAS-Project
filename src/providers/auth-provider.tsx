"use client"

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

export interface AppUser {
  id: string
  employee_no: string
  name: string
  dept: string | null
  designation: string | null
  role: string
  active_status: boolean
}

interface AuthContextType {
  user: AppUser | null
  authUser: User | null
  loading: boolean
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  authUser: null,
  loading: true,
  signOut: async () => {},
  refreshUser: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single()
    if (error) {
      console.error("Profile fetch error:", error.message)
      return
    }
    if (data) {
      const profile: AppUser = {
        id: data.id,
        employee_no: data.employee_no,
        name: data.name,
        dept: data.dept ?? null,
        designation: data.designation ?? null,
        role: data.role,
        active_status: data.active_status ?? true,
      }
      setUser(profile)
    }
  }

  useEffect(() => {
    let cancelled = false
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session?.user && !cancelled) {
        setAuthUser(session.user)
        await fetchProfile(session.user.id)
      }
      if (!cancelled) setLoading(false)
    }
    init()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user && !cancelled) {
        setAuthUser(session.user)
        await fetchProfile(session.user.id)
      } else {
        setAuthUser(null)
        setUser(null)
      }
    })

    return () => { cancelled = true; subscription.unsubscribe() }
  }, [])

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
    } catch (e) {
      console.error("Sign out error:", e)
    }
    setAuthUser(null)
    setUser(null)
  }

  const refreshUser = async () => {
    if (authUser) await fetchProfile(authUser.id)
  }

  return (
    <AuthContext.Provider value={{ user, authUser, loading, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
