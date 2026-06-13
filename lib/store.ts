export type Presence = "online" | "away" | "offline"

export type User = {
  id: string
  name: string
  username: string
  email: string
  password: string
  bio: string
  avatarColor: string
  avatarUrl?: string
  presence: Presence
  isBot?: boolean
}

export type MessageType = "text" | "image" | "video" | "file"

export type Message = {
  id: string
  pairKey: string // sorted "idA__idB"
  senderId: string
  type: MessageType
  text?: string
  mediaUrl?: string
  mediaName?: string
  createdAt: number
  read: boolean
}

export type FriendRequest = {
  id: string
  fromId: string
  toId: string
  createdAt: number
}

export type DB = {
  users: User[]
  sessionUserId: string | null
  messages: Message[]
  requests: FriendRequest[]
  friendships: { a: string; b: string }[]
}

export const STORAGE_KEY = "nexa_db_v1"

const avatarColors = [
  "linear-gradient(135deg,#e0218a,#ff6f91)",
  "linear-gradient(135deg,#1e90ff,#00d4ff)",
  "linear-gradient(135deg,#7b2ff7,#f107a3)",
  "linear-gradient(135deg,#11998e,#38ef7d)",
  "linear-gradient(135deg,#f7971e,#ffd200)",
  "linear-gradient(135deg,#fc5c7d,#6a82fb)",
]

export function colorFor(seed: string) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return avatarColors[h % avatarColors.length]
}

export function pairKey(a: string, b: string) {
  return [a, b].sort().join("__")
}

export function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// Seeded people the new user can already chat with / find
export function seedBots(): User[] {
  const base: Omit<User, "id" | "avatarColor">[] = [
    {
      name: "ليلى حسن",
      username: "laila",
      email: "laila@nexa.app",
      password: "demo",
      bio: "مصمّمة جرافيك ومحبّة للقهوة ☕",
      presence: "online",
      isBot: true,
    },
    {
      name: "Omar Khalid",
      username: "omar",
      email: "omar@nexa.app",
      password: "demo",
      bio: "Football, code, and late-night talks.",
      presence: "online",
      isBot: true,
    },
    {
      name: "Sara Nour",
      username: "sara",
      email: "sara@nexa.app",
      password: "demo",
      bio: "Traveler. Photographer. Dreamer.",
      presence: "away",
      isBot: true,
    },
    {
      name: "يوسف عماد",
      username: "youssef",
      email: "youssef@nexa.app",
      password: "demo",
      bio: "طالب هندسة | أحب التقنية",
      presence: "offline",
      isBot: true,
    },
    {
      name: "Mia Chen",
      username: "mia",
      email: "mia@nexa.app",
      password: "demo",
      bio: "Tea > coffee. Fight me.",
      presence: "online",
      isBot: true,
    },
  ]
  return base.map((b) => ({
    ...b,
    id: "bot_" + b.username,
    avatarColor: colorFor(b.username),
  }))
}

// Bot replies, picked at random, localized loosely
export const botReplies = [
  "هههه تمام 😄",
  "أوكي، وصلتني!",
  "صح كلامك 👍",
  "Haha for sure!",
  "Let me check and get back to you.",
  "تمام نتكلم بعدين",
  "Nice one 🔥",
  "أكيد، أنا موافق",
  "Sounds good to me 🙌",
  "وانت كيفك اليوم؟",
]

export function loadDB(): DB {
  if (typeof window === "undefined") {
    return { users: [], sessionUserId: null, messages: [], requests: [], friendships: [] }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as DB
  } catch {
    // ignore
  }
  const bots = seedBots()
  const db: DB = {
    users: bots,
    sessionUserId: null,
    messages: [],
    requests: [],
    friendships: [],
  }
  saveDB(db)
  return db
}

export function saveDB(db: DB) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}
