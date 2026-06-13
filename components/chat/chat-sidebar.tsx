"use client"

import { useState } from "react"
import { Check, LogOut, MessageSquarePlus, Settings, UserPlus, X } from "lucide-react"
import { useApp } from "@/components/providers/app-provider"
import { Logo } from "@/components/brand/logo"
import { UserAvatar } from "@/components/brand/user-avatar"
import { LanguageToggle } from "@/components/brand/language-toggle"
import { AddFriendDialog } from "@/components/chat/add-friend-dialog"
import { ProfileDialog } from "@/components/chat/profile-dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatRelative } from "@/lib/time"

export function ChatSidebar({
  activePeerId,
  onSelect,
}: {
  activePeerId: string | null
  onSelect: (id: string) => void
}) {
  const {
    t,
    lang,
    currentUser,
    conversations,
    friends,
    incomingRequests,
    acceptRequest,
    declineRequest,
    logout,
  } = useApp()
  const [addOpen, setAddOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  if (!currentUser) return null

  return (
    <>
      {/* header */}
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <Logo size={30} withWordmark />
        <div className="flex items-center gap-1.5">
          <LanguageToggle />
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setAddOpen(true)}
            aria-label={t("addFriend")}
          >
            <UserPlus className="size-5" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={t("profile")}
            >
              <UserAvatar user={currentUser} size={34} showPresence />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <div className="px-2 py-1.5">
                <p className="truncate text-sm font-semibold">{currentUser.name}</p>
                <p className="truncate text-xs text-muted-foreground" dir="ltr">
                  @{currentUser.username}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setProfileOpen(true)}>
                <Settings className="size-4" />
                {t("editProfile")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                <LogOut className="size-4" />
                {t("logout")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* tabs */}
      <Tabs defaultValue="chats" className="flex min-h-0 flex-1 flex-col">
        <TabsList className="mx-3 mt-3 grid grid-cols-3">
          <TabsTrigger value="chats">{t("chats")}</TabsTrigger>
          <TabsTrigger value="friends">{t("friends")}</TabsTrigger>
          <TabsTrigger value="requests" className="relative">
            {t("requests")}
            {incomingRequests.length > 0 && (
              <Badge className="brand-gradient ms-1 size-5 justify-center border-0 p-0 text-[10px] text-white">
                {incomingRequests.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* CHATS */}
        <TabsContent value="chats" className="min-h-0 flex-1 overflow-y-auto scrollbar-thin px-2 py-2">
          {conversations.length === 0 ? (
            <SidebarEmpty
              icon={<MessageSquarePlus className="size-7" />}
              title={t("noChats")}
              desc={t("noChatsDesc")}
              action={
                <Button onClick={() => setAddOpen(true)} className="brand-gradient border-0 text-white">
                  {t("addFriend")}
                </Button>
              }
            />
          ) : (
            <ul className="space-y-1">
              {conversations.map(({ peer, lastMessage, unread }) => (
                <li key={peer.id}>
                  <button
                    onClick={() => onSelect(peer.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-start transition-colors ${
                      activePeerId === peer.id ? "bg-secondary" : "hover:bg-secondary/60"
                    }`}
                  >
                    <UserAvatar user={peer} size={46} showPresence />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold">{peer.name}</span>
                        {lastMessage && (
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {formatRelative(lastMessage.createdAt, lang)}
                          </span>
                        )}
                      </span>
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm text-muted-foreground">
                          {lastMessage ? preview(lastMessage, currentUser.id, t) : peer.bio || ""}
                        </span>
                        {unread > 0 && (
                          <span className="brand-gradient flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white">
                            {unread}
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        {/* FRIENDS */}
        <TabsContent value="friends" className="min-h-0 flex-1 overflow-y-auto scrollbar-thin px-2 py-2">
          {friends.length === 0 ? (
            <SidebarEmpty
              icon={<UserPlus className="size-7" />}
              title={t("noFriends")}
              desc={t("noChatsDesc")}
            />
          ) : (
            <ul className="space-y-1">
              {friends.map((f) => (
                <li key={f.id}>
                  <div className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 hover:bg-secondary/60">
                    <UserAvatar user={f} size={44} showPresence />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{f.name}</p>
                      <p className="truncate text-xs text-muted-foreground" dir="ltr">
                        @{f.username}
                      </p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => onSelect(f.id)}>
                      {t("message")}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        {/* REQUESTS */}
        <TabsContent value="requests" className="min-h-0 flex-1 overflow-y-auto scrollbar-thin px-2 py-2">
          {incomingRequests.length === 0 ? (
            <SidebarEmpty icon={<UserPlus className="size-7" />} title={t("noRequests")} desc="" />
          ) : (
            <ul className="space-y-1">
              {incomingRequests.map(({ request, from }) => (
                <li key={request.id}>
                  <div className="flex items-center gap-3 rounded-xl px-2.5 py-2.5">
                    <UserAvatar user={from} size={44} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{from.name}</p>
                      <p className="truncate text-xs text-muted-foreground" dir="ltr">
                        @{from.username}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      className="brand-gradient size-8 border-0 text-white"
                      onClick={() => acceptRequest(request.id)}
                      aria-label={t("accept")}
                    >
                      <Check className="size-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="size-8"
                      onClick={() => declineRequest(request.id)}
                      aria-label={t("decline")}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <AddFriendDialog open={addOpen} onOpenChange={setAddOpen} onMessage={onSelect} />
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </>
  )
}

function preview(
  msg: { type: string; text?: string; senderId: string },
  myId: string,
  t: ReturnType<typeof useApp>["t"],
) {
  const prefix = msg.senderId === myId ? `${t("you")}: ` : ""
  if (msg.type === "image") return `${prefix}📷 ${t("photo")}`
  if (msg.type === "video") return `${prefix}🎬 ${t("video")}`
  if (msg.type === "file") return `${prefix}📎 ${t("file")}`
  return `${prefix}${msg.text ?? ""}`
}

function SidebarEmpty({
  icon,
  title,
  desc,
  action,
}: {
  icon: React.ReactNode
  title: string
  desc: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
        {icon}
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        {desc && <p className="mt-1 text-sm text-muted-foreground">{desc}</p>}
      </div>
      {action}
    </div>
  )
}
