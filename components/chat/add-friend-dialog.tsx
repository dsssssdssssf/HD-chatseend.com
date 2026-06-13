"use client"

import { useState } from "react"
import { Check, Search, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { useApp } from "@/components/providers/app-provider"
import { UserAvatar } from "@/components/brand/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function AddFriendDialog({
  open,
  onOpenChange,
  onMessage,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onMessage: (id: string) => void
}) {
  const { t, searchUsers, sendFriendRequest } = useApp()
  const [query, setQuery] = useState("")
  const results = searchUsers(query)

  function handleAdd(id: string, name: string) {
    const res = sendFriendRequest(id)
    if (res.ok) toast.success(`${t("requestSent")} · ${name}`)
    else toast.error(t(res.error))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("addFriend")}</DialogTitle>
          <DialogDescription>{t("usernameHint")}</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchUsers")}
            className="ps-9"
            autoFocus
          />
        </div>

        <div className="max-h-72 space-y-1 overflow-y-auto scrollbar-thin">
          {query.trim() && results.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">{t("userNotFound")}</p>
          )}
          {results.map(({ user, isFriend, requested }) => (
            <div key={user.id} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-secondary/60">
              <UserAvatar user={user} size={42} showPresence />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground" dir="ltr">
                  @{user.username}
                </p>
              </div>
              {isFriend ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    onMessage(user.id)
                    onOpenChange(false)
                  }}
                >
                  {t("message")}
                </Button>
              ) : requested ? (
                <Button size="sm" variant="ghost" disabled className="gap-1">
                  <Check className="size-4" />
                  {t("requestSent")}
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="brand-gradient gap-1 border-0 text-white"
                  onClick={() => handleAdd(user.id, user.name)}
                >
                  <UserPlus className="size-4" />
                  {t("sendRequest")}
                </Button>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
