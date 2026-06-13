"use client"

import { useEffect, useRef, useState } from "react"
import { Camera } from "lucide-react"
import { toast } from "sonner"
import { useApp } from "@/components/providers/app-provider"
import { UserAvatar } from "@/components/brand/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Presence } from "@/lib/store"

const presences: Presence[] = ["online", "away", "offline"]

export function ProfileDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { t, currentUser, updateProfile } = useApp()
  const [name, setName] = useState("")
  const [bio, setBio] = useState("")
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined)
  const [presence, setPresence] = useState<Presence>("online")
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && currentUser) {
      setName(currentUser.name)
      setBio(currentUser.bio)
      setAvatarUrl(currentUser.avatarUrl)
      setPresence(currentUser.presence)
    }
  }, [open, currentUser])

  if (!currentUser) return null

  function handleAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarUrl(URL.createObjectURL(file))
    e.target.value = ""
  }

  function handleSave() {
    updateProfile({ name: name.trim() || currentUser!.name, bio, avatarUrl, presence })
    toast.success(t("profileSaved"))
    onOpenChange(false)
  }

  const presenceLabel: Record<Presence, string> = {
    online: t("online"),
    away: t("away"),
    offline: t("offline"),
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("editProfile")}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="relative rounded-full"
            aria-label={t("changeAvatar")}
          >
            <UserAvatar user={{ ...currentUser, avatarUrl, name }} size={88} />
            <span className="brand-gradient absolute bottom-0 end-0 flex size-7 items-center justify-center rounded-full text-white ring-2 ring-card">
              <Camera className="size-4" />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
          <p className="text-xs text-muted-foreground" dir="ltr">
            @{currentUser.username}
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pf-name">{t("name")}</Label>
          <Input id="pf-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pf-bio">{t("bio")}</Label>
          <Textarea
            id="pf-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={t("bioPlaceholder")}
            rows={3}
          />
        </div>

        <div className="space-y-1.5">
          <Label>{t("online")}</Label>
          <div className="flex gap-2">
            {presences.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPresence(p)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  presence === p
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border text-muted-foreground hover:bg-secondary/60"
                }`}
              >
                {presenceLabel[p]}
              </button>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button onClick={handleSave} className="brand-gradient border-0 text-white">
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
