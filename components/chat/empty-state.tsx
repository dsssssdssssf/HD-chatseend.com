"use client"

import { MessagesSquare } from "lucide-react"
import { useApp } from "@/components/providers/app-provider"
import { Logo } from "@/components/brand/logo"

export function EmptyState() {
  const { t } = useApp()
  return (
    <div className="flex h-dvh w-full flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10 brand-gradient rounded-full opacity-20 blur-2xl" />
        <span className="brand-gradient flex size-20 items-center justify-center rounded-3xl text-white">
          <MessagesSquare className="size-9" />
        </span>
      </div>
      <h2 className="font-display text-2xl font-bold">{t("selectChat")}</h2>
      <p className="max-w-sm text-muted-foreground">{t("selectChatDesc")}</p>
      <div className="mt-2 opacity-60">
        <Logo size={22} withWordmark />
      </div>
    </div>
  )
}
