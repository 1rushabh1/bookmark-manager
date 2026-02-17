"use client"
import { supabase } from "@/lib/supabase"
import { useEffect, useState } from "react"
import { User } from "@supabase/supabase-js"

type Bookmark = {
  id: number
  title: string
  url: string
  user_id: string
  created_at: string
}


export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [title, setTitle] = useState("")
  const [url, setUrl] = useState("")

  // Get user session
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      if (data.user) fetchBookmarks()
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
      if (session?.user) fetchBookmarks()
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  // Fetch bookmarks
const fetchBookmarks = async () => {
  const { data } = await supabase
    .from("bookmarks")
    .select("*")
    .order("created_at", { ascending: false })

  setBookmarks(data || [])
}

  // Realtime updates
useEffect(() => {
  const channel = supabase
    .channel("bookmarks")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "bookmarks" },
      () => fetchBookmarks()
    )
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "bookmarks" },
      () => fetchBookmarks()
    )
    .on(
      "postgres_changes",
      { event: "DELETE", schema: "public", table: "bookmarks" },
      () => fetchBookmarks()
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}, [])


  // Google Login
const login = async () => {
  await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      queryParams: {
        prompt: "select_account",
      },
    },
  })
}


  const logout = async () => {
    await supabase.auth.signOut()
  }

  // Add bookmark
 const addBookmark = async () => {
  if (!title || !url || !user) return

    await supabase.from("bookmarks").insert([
      {
        title,
        url,
        user_id: user.id,
      },
    ])

    setTitle("")
    setUrl("")
  }

  // Delete
 const deleteBookmark = async (id: number) => {
  await supabase.from("bookmarks").delete().eq("id", id)
}

  // UI
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <button
          onClick={login}
          className="bg-black text-white px-6 py-3 rounded-lg shadow"
        >
          Sign in with Google
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between mb-6">
          <h1 className="text-2xl font-bold">Bookmark Manager</h1>
          <button onClick={logout} className="text-red-500">
            Logout
          </button>
        </div>

        {/* Add Form */}
        <div className="bg-white p-4 rounded shadow mb-6">
          <input
            placeholder="Title"
            className="border p-2 w-full mb-2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            placeholder="URL"
            className="border p-2 w-full mb-2"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button
            onClick={addBookmark}
            className="bg-black text-white px-4 py-2 rounded"
          >
            Add Bookmark
          </button>
        </div>

        {/* List */}
        <div className="space-y-3">
          {bookmarks.map((b) => (
            <div
              key={b.id}
              className="bg-white p-4 rounded shadow flex justify-between"
            >
              <div>
                <p className="font-semibold">{b.title}</p>
                <a href={b.url} target="_blank" className="text-blue-500">
                  {b.url}
                </a>
              </div>
              <button
                onClick={() => deleteBookmark(b.id)}
                className="text-red-500"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
