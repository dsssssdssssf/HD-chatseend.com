"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeft, Check, CheckCheck, Paperclip, SendHorizontal } from "lucide-react"
import { useApp } from "@/components/providers/app-provider"
import { UserAvatar } from "@/components/brand/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Message } from "@/lib/store"
import { formatTime } from "@/lib/time"
import { cn } from "@/lib/utils"

export function Conversation({ peerId, onBack }: { peerId: string; onBack: () => void }) {
  const { t, lang, currentUser, getUser, messagesFor, sendMessage, markRead } = useApp()
  const [text, setText] = useState("")
  const peer = getUser(peerId)
  const messages = messagesFor(peerId)
  const scrollRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // mark incoming as read whenever this conversation is open / updates
  useEffect(() => {
    markRead(peerId)
  }, [peerId, messages.length, markRead])

  // autoscroll to bottom
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, peerId])

  const grouped = useMemo(() => groupByDay(messages, lang), [messages, lang])

  if (!peer || !currentUser) return null

  function handleSend() {
    const value = text.trim()
    if (!value) return
    sendMessage(peerId, { type: "text", text: value })
    setText("")
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const type = file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("video/")
        ? "video"
        : "file"
    sendMessage(peerId, { type, mediaUrl: url, mediaName: file.name })
    e.target.value = ""
  }

  const presenceLabel =
    peer.presence === "online" ? t("online") : peer.presence === "away" ? t("away") : t("offline")

  return (
    <div className="flex h-dvh min-w-0 flex-1 flex-col bg-background">
      {/* header */}
      <div className="flex items-center gap-3 border-b border-border bg-card/40 px-3 py-2.5 backdrop-blur">
        <Button size="icon" variant="ghost" className="md:hidden" onClick={onBack} aria-label={t("back")}>
          <ArrowLeft className="size-5 rtl:rotate-180" />
        </Button>
        <UserAvatar user={peer} size={42} showPresence />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{peer.name}</p>
          <p
            className={cn(
              "truncate text-xs",
              peer.presence === "online" ? "text-emerald-400" : "text-muted-foreground",
            )}
          >
            {presenceLabel}
          </p>
        </div>
      </div>

      {/* messages */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto scrollbar-thin px-3 py-4 md:px-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-1">
          {grouped.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <div className="my-3 flex justify-center">
                <span className="rounded-full bg-secondary px-3 py-1 text-[11px] text-muted-foreground">
                  {group.label}
                </span>
              </div>
              {group.items.map((m, i) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  mine={m.senderId === currentUser.id}
                  showTail={
                    i === group.items.length - 1 || group.items[i + 1].senderId !== m.senderId
                  }
                  lang={lang}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* composer */}
      <div className="border-t border-border bg-card/40 px-3 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-end gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={handleFile}
          />
          <Button
            size="icon"
            variant="ghost"
            className="shrink-0"
            onClick={() => fileRef.current?.click()}
            aria-label={t("attach")}
          >
            <Paperclip className="size-5" />
          </Button>
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder={t("typeMessage")}
            className="h-11 rounded-full bg-background"
          />
          <Button
            size="icon"
            className="brand-gradient size-11 shrink-0 rounded-full border-0 text-white"
            onClick={handleSend}
            disabled={!text.trim()}
            aria-label={t("send")}
          >
            <SendHorizontal className="size-5 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    </div>
  )
}

function MessageBubble({
  message,
  mine,
  showTail,
  lang,
}: {
  message: Message
  mine: boolean
  showTail: boolean
  lang: "ar" | "en"
}) {
  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[78%] overflow-hidden rounded-2xl text-sm leading-relaxed",
          message.type === "text" ? "px-3.5 py-2" : "p-1",
          mine
            ? "brand-gradient text-white"
            : "bg-secondary text-secondary-foreground",
          showTail ? (mine ? "rounded-ee-md" : "rounded-es-md") : "",
        )}
      >
        {message.type === "image" && message.mediaUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={message.mediaUrl || "/placeholder.svg"}
            alt={message.mediaName || "image"}
            className="max-h-72 w-full rounded-xl object-cover"
          />
        )}
        {message.type === "video" && message.mediaUrl && (
          <video src={message.mediaUrl} controls className="max-h-72 w-full rounded-xl" />
        )}
        {message.type === "file" && (
          <a
            href={message.mediaUrl}
            download={message.mediaName}
            className="flex items-center gap-2 px-2 py-2 underline-offset-2 hover:underline"
          >
            <Paperclip className="size-4" />
            {message.mediaName}
          </a>
        )}
        {message.text && <p className="whitespace-pre-wrap break-words">{message.text}</p>}
        <span
          className={cn(
            "mt-0.5 flex items-center justify-end gap-1 text-[10px]",
            message.type !== "text" && "px-2 pb-1",
            mine ? "text-white/70" : "text-muted-foreground",
          )}
        >
          {formatTime(message.createdAt, lang)}
          {mine &&
            (message.read ? <CheckCheck className="size-3.5" /> : <Check className="size-3.5" />)}
        </span>
      </div>
    </div>
  )
}

function groupByDay(messages: Message[], lang: "ar" | "en") {
  const groups: { label: string; items: Message[] }[] = []
  for (const m of messages) {
    const label = new Date(m.createdAt).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {
      weekday: "long",
      day: "numeric",
      month: "short",
    })
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.items.push(m)
    else groups.push({ label, items: [m] })
  }
  return groups
}
