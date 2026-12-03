import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { currentUser, onAuthChange } from './store'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    currentUser().then((u) => { setUser(u); setReady(true) })
    return onAuthChange(setUser)
  }, [])
  return { user, ready }
}
