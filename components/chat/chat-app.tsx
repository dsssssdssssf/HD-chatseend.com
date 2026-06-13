"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useApp } from "@/components/providers/app-provider"
import { ChatSidebar } from "@/components/chat/chat-sidebar"
import { Conversation } from "@/components/chat/conversation"
import { EmptyState } from "@/components/chat/empty-state"
import { cn } from "@/lib/utils"

export function ChatApp() {
  const { ready, currentUser } = useApp()
  const router = useRouter()
  const [activePeerId, setActivePeerId] = useState<string | null>(null)

  useEffect(() => {
    if (ready && !currentUser) router.replace("/login")
  }, [ready, currentUser, router])

  if (!ready || !currentUser) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background text-muted-foreground">
        ...
      </div>
    )
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {/* Sidebar: full width on mobile when no chat open, fixed width on desktop */}
      <aside
        className={cn(
          "flex w-full flex-col border-e border-border bg-sidebar md:w-[340px] lg:w-[380px]",
          activePeerId ? "hidden md:flex" : "flex",
        )}
      >
        <ChatSidebar activePeerId={activePeerId} onSelect={setActivePeerId} />
      </aside>

      {/* Conversation panel */}
      <main className={cn("min-w-0 flex-1", activePeerId ? "flex" : "hidden md:flex")}>
        {activePeerId ? (
          <Conversation peerId={activePeerId} onBack={() => setActivePeerId(null)} />
        ) : (
          <EmptyState />
        )}
      </main>
    </div>
  )
}
