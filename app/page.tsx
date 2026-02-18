'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

type Item = {
  id: number
  name: string
  created_at: string
}

export default function HomePage() {
  const router = useRouter()
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<string | null>(null)

  useEffect(() => {
    checkUser()
    fetchItems()
  }, [])

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/auth/login')
    } else {
      setUser(session.user.email ?? null)
    }
  }

  async function fetchItems() {
    const { data, error } = await supabase
      .from('settings')          // 👈 change to your table name
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) setItems(data)
    setLoading(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <p className="text-zinc-400 text-sm">{user}</p>
          <button
            onClick={handleLogout}
            className="text-sm text-zinc-500 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>

        {loading ? (
          <p className="text-zinc-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-zinc-500">No items found.</p>
        ) : (
          <ul className="space-y-3">
            {items.map(item => (
              <li key={item.id} className="p-4 bg-zinc-900 rounded-xl border border-zinc-800 text-white">
                {item.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
