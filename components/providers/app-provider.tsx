"use client"

import type React from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import {
  type DB,
  type FriendRequest,
  type Message,
  type MessageType,
  type User,
  botReplies,
  colorFor,
  loadDB,
  pairKey,
  saveDB,
  uid,
} from "@/lib/store"
import { type Lang, type TranslationKey, translations } from "@/lib/i18n"
import { Toaster } from "@/components/ui/sonner"

type SendPayload = {
  type: MessageType
  text?: string
  mediaUrl?: string
  mediaName?: string
}

type Conversation = {
  peer: User
  lastMessage?: Message
  unread: number
}

type AppContextType = {
  ready: boolean
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: TranslationKey) => string
  currentUser: User | null
  users: User[]
  // auth
  signup: (data: { name: string; username: string; email: string; password: string }) =>
    | { ok: true }
    | { ok: false; error: TranslationKey }
  login: (email: string, password: string) => { ok: true } | { ok: false; error: TranslationKey }
  logout: () => void
  updateProfile: (partial: Partial<Pick<User, "name" | "bio" | "avatarUrl" | "presence">>) => void
  // friends
  friends: User[]
  incomingRequests: { request: FriendRequest; from: User }[]
  searchUsers: (q: string) => { user: User; isFriend: boolean; requested: boolean }[]
  sendFriendRequest: (toId: string) => { ok: true } | { ok: false; error: TranslationKey }
  acceptRequest: (id: string) => void
  declineRequest: (id: string) => void
  // chat
  conversations: Conversation[]
  messagesFor: (peerId: string) => Message[]
  sendMessage: (peerId: string, payload: SendPayload) => void
  markRead: (peerId: string) => void
  getUser: (id: string) => User | undefined
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DB>(() => ({
    users: [],
    sessionUserId: null,
    messages: [],
    requests: [],
    friendships: [],
  }))
  const [lang, setLangState] = useState<Lang>("ar")
  const [ready, setReady] = useState(false)
  const dbRef = useRef(db)
  dbRef.current = db

  // hydrate
  useEffect(() => {
    const loaded = loadDB()
    setDb(loaded)
    const savedLang = (localStorage.getItem("nexa_lang") as Lang) || "ar"
    setLangState(savedLang)
    setReady(true)
  }, [])

  // persist + apply lang/dir to document
  useEffect(() => {
    if (!ready) return
    saveDB(db)
  }, [db, ready])

  useEffect(() => {
    if (!ready) return
    localStorage.setItem("nexa_lang", lang)
    document.documentElement.lang = lang
    document.documentElement.dir = translations[lang].dir
  }, [lang, ready])

  const commit = useCallback((updater: (prev: DB) => DB) => {
    setDb((prev) => updater(prev))
  }, [])

  const setLang = useCallback((l: Lang) => setLangState(l), [])
  const t = useCallback((key: TranslationKey) => translations[lang][key] as string, [lang])

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === db.sessionUserId) ?? null,
    [db.users, db.sessionUserId],
  )

  const getUser = useCallback((id: string) => dbRef.current.users.find((u) => u.id === id), [])

  // ---- auth ----
  const signup: AppContextType["signup"] = useCallback(
    (data) => {
      const cur = dbRef.current
      const uname = data.username.trim().toLowerCase()
      if (cur.users.some((u) => u.username.toLowerCase() === uname)) {
        return { ok: false, error: "usernameTaken" }
      }
      if (cur.users.some((u) => u.email.toLowerCase() === data.email.trim().toLowerCase())) {
        return { ok: false, error: "emailTaken" }
      }
      const id = "u_" + uid()
      const newUser: User = {
        id,
        name: data.name.trim(),
        username: uname,
        email: data.email.trim(),
        password: data.password,
        bio: "",
        avatarColor: colorFor(uname),
        presence: "online",
      }
      // seed two friendships + welcome messages so the app feels alive
      const laila = cur.users.find((u) => u.username === "laila")
      const omar = cur.users.find((u) => u.username === "omar")
      const now = Date.now()
      const seedMsgs: Message[] = []
      const seedFriends: { a: string; b: string }[] = []
      if (laila) {
        seedFriends.push({ a: id, b: laila.id })
        seedMsgs.push({
          id: uid(),
          pairKey: pairKey(id, laila.id),
          senderId: laila.id,
          type: "text",
          text: lang === "ar" ? "أهلاً بك في Nexa! 🎉 سعيدة بانضمامك." : "Welcome to Nexa! 🎉 Glad to have you.",
          createdAt: now - 1000 * 60 * 8,
          read: false,
        })
      }
      if (omar) {
        seedFriends.push({ a: id, b: omar.id })
        seedMsgs.push({
          id: uid(),
          pairKey: pairKey(id, omar.id),
          senderId: omar.id,
          type: "text",
          text: lang === "ar" ? "يا هلا! جرّب ترسل لي صورة 📸" : "Hey! Try sending me a photo 📸",
          createdAt: now - 1000 * 60 * 3,
          read: false,
        })
      }
      commit((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        sessionUserId: id,
        friendships: [...prev.friendships, ...seedFriends],
        messages: [...prev.messages, ...seedMsgs],
      }))
      return { ok: true }
    },
    [commit, lang],
  )

  const login: AppContextType["login"] = useCallback((email, password) => {
    const cur = dbRef.current
    const user = cur.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    )
    if (!user) return { ok: false, error: "authError" }
    commit((prev) => ({ ...prev, sessionUserId: user.id }))
    return { ok: true }
  }, [commit])

  const logout = useCallback(() => {
    commit((prev) => ({ ...prev, sessionUserId: null }))
  }, [commit])

  const updateProfile: AppContextType["updateProfile"] = useCallback(
    (partial) => {
      commit((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.sessionUserId ? { ...u, ...partial } : u)),
      }))
    },
    [commit],
  )

  // ---- friends ----
  const friends = useMemo(() => {
    if (!currentUser) return []
    const ids = new Set<string>()
    db.friendships.forEach((f) => {
      if (f.a === currentUser.id) ids.add(f.b)
      if (f.b === currentUser.id) ids.add(f.a)
    })
    return db.users.filter((u) => ids.has(u.id))
  }, [db.friendships, db.users, currentUser])

  const incomingRequests = useMemo(() => {
    if (!currentUser) return []
    return db.requests
      .filter((r) => r.toId === currentUser.id)
      .map((r) => ({ request: r, from: db.users.find((u) => u.id === r.fromId)! }))
      .filter((x) => x.from)
  }, [db.requests, db.users, currentUser])

  const isFriendWith = useCallback(
    (otherId: string) => {
      if (!currentUser) return false
      return db.friendships.some(
        (f) =>
          (f.a === currentUser.id && f.b === otherId) || (f.b === currentUser.id && f.a === otherId),
      )
    },
    [db.friendships, currentUser],
  )

  const searchUsers: AppContextType["searchUsers"] = useCallback(
    (q) => {
      if (!currentUser) return []
      const query = q.trim().toLowerCase()
      if (!query) return []
      return db.users
        .filter(
          (u) =>
            u.id !== currentUser.id &&
            (u.username.toLowerCase().includes(query) || u.name.toLowerCase().includes(query)),
        )
        .map((u) => ({
          user: u,
          isFriend: isFriendWith(u.id),
          requested: db.requests.some((r) => r.fromId === currentUser.id && r.toId === u.id),
        }))
    },
    [db.users, db.requests, currentUser, isFriendWith],
  )

  const sendFriendRequest: AppContextType["sendFriendRequest"] = useCallback(
    (toId) => {
      const cur = dbRef.current
      const me = cur.users.find((u) => u.id === cur.sessionUserId)
      if (!me) return { ok: false, error: "authError" }
      if (toId === me.id) return { ok: false, error: "cannotAddSelf" }
      const already = cur.friendships.some(
        (f) => (f.a === me.id && f.b === toId) || (f.b === me.id && f.a === toId),
      )
      if (already) return { ok: false, error: "alreadyFriends" }
      const target = cur.users.find((u) => u.id === toId)
      // bots auto-accept; real users get a pending request
      if (target?.isBot) {
        const welcome: Message = {
          id: uid(),
          pairKey: pairKey(me.id, toId),
          senderId: toId,
          type: "text",
          text: lang === "ar" ? "شكرًا على الإضافة! 👋" : "Thanks for adding me! 👋",
          createdAt: Date.now(),
          read: false,
        }
        commit((prev) => ({
          ...prev,
          friendships: [...prev.friendships, { a: me.id, b: toId }],
          messages: [...prev.messages, welcome],
        }))
        return { ok: true }
      }
      commit((prev) => ({
        ...prev,
        requests: [
          ...prev.requests,
          { id: uid(), fromId: me.id, toId, createdAt: Date.now() },
        ],
      }))
      return { ok: true }
    },
    [commit, lang],
  )

  const acceptRequest = useCallback(
    (id: string) => {
      commit((prev) => {
        const req = prev.requests.find((r) => r.id === id)
        if (!req) return prev
        return {
          ...prev,
          requests: prev.requests.filter((r) => r.id !== id),
          friendships: [...prev.friendships, { a: req.fromId, b: req.toId }],
        }
      })
    },
    [commit],
  )

  const declineRequest = useCallback(
    (id: string) => {
      commit((prev) => ({ ...prev, requests: prev.requests.filter((r) => r.id !== id) }))
    },
    [commit],
  )

  // ---- chat ----
  const conversations = useMemo<Conversation[]>(() => {
    if (!currentUser) return []
    return friends
      .map((peer) => {
        const key = pairKey(currentUser.id, peer.id)
        const msgs = db.messages.filter((m) => m.pairKey === key)
        const lastMessage = msgs[msgs.length - 1]
        const unread = msgs.filter((m) => m.senderId !== currentUser.id && !m.read).length
        return { peer, lastMessage, unread }
      })
      .sort((a, b) => (b.lastMessage?.createdAt ?? 0) - (a.lastMessage?.createdAt ?? 0))
  }, [friends, db.messages, currentUser])

  const messagesFor = useCallback(
    (peerId: string) => {
      if (!currentUser) return []
      const key = pairKey(currentUser.id, peerId)
      return db.messages.filter((m) => m.pairKey === key).sort((a, b) => a.createdAt - b.createdAt)
    },
    [db.messages, currentUser],
  )

  const sendMessage: AppContextType["sendMessage"] = useCallback(
    (peerId, payload) => {
      const cur = dbRef.current
      const me = cur.users.find((u) => u.id === cur.sessionUserId)
      if (!me) return
      const key = pairKey(me.id, peerId)
      const msg: Message = {
        id: uid(),
        pairKey: key,
        senderId: me.id,
        type: payload.type,
        text: payload.text,
        mediaUrl: payload.mediaUrl,
        mediaName: payload.mediaName,
        createdAt: Date.now(),
        read: true,
      }
      commit((prev) => ({ ...prev, messages: [...prev.messages, msg] }))

      // bot auto-reply
      const peer = cur.users.find((u) => u.id === peerId)
      if (peer?.isBot) {
        const delay = 1100 + Math.random() * 1600
        setTimeout(() => {
          const reply: Message = {
            id: uid(),
            pairKey: key,
            senderId: peerId,
            type: "text",
            text: botReplies[Math.floor(Math.random() * botReplies.length)],
            createdAt: Date.now(),
            read: false,
          }
          setDb((prev) => ({ ...prev, messages: [...prev.messages, reply] }))
        }, delay)
      }
    },
    [commit],
  )

  const markRead = useCallback(
    (peerId: string) => {
      commit((prev) => {
        if (!prev.sessionUserId) return prev
        const key = pairKey(prev.sessionUserId, peerId)
        let changed = false
        const messages = prev.messages.map((m) => {
          if (m.pairKey === key && m.senderId !== prev.sessionUserId && !m.read) {
            changed = true
            return { ...m, read: true }
          }
          return m
        })
        return changed ? { ...prev, messages } : prev
      })
    },
    [commit],
  )

  const value: AppContextType = {
    ready,
    lang,
    setLang,
    t,
    currentUser,
    users: db.users,
    signup,
    login,
    logout,
    updateProfile,
    friends,
    incomingRequests,
    searchUsers,
    sendFriendRequest,
    acceptRequest,
    declineRequest,
    conversations,
    messagesFor,
    sendMessage,
    markRead,
    getUser,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
      <Toaster position={lang === "ar" ? "bottom-left" : "bottom-right"} />
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}
