"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { ArrowRight, Image as ImageIcon, MessageCircle, UserPlus, Zap } from "lucide-react"
import { useApp } from "@/components/providers/app-provider"
import { Logo } from "@/components/brand/logo"
import { LanguageToggle } from "@/components/brand/language-toggle"
import { Button } from "@/components/ui/button"

export function Landing() {
  const { t, ready, currentUser } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (ready && currentUser) router.replace("/chat")
  }, [ready, currentUser, router])

  const features = [
    { icon: Zap, title: t("feature1Title"), desc: t("feature1Desc") },
    { icon: ImageIcon, title: t("feature2Title"), desc: t("feature2Desc") },
    { icon: UserPlus, title: t("feature3Title"), desc: t("feature3Desc") },
    { icon: MessageCircle, title: t("feature4Title"), desc: t("feature4Desc") },
  ]

  return (
    <div className="relative min-h-dvh overflow-hidden bg-background">
      {/* ambient glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 start-1/4 size-[34rem] rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute top-1/3 end-0 size-[28rem] rounded-full bg-accent/20 blur-[120px]" />
      </div>

      {/* nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo size={36} withWordmark />
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/login">{t("login")}</Link>
          </Button>
          <Button asChild className="brand-gradient border-0 text-white">
            <Link href="/signup">{t("getStarted")}</Link>
          </Button>
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-12 md:pt-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div className="text-center md:text-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {t("tagline")}
            </span>
            <h1 className="mt-5 text-balance font-display text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              {t("heroTitle")}
            </h1>
            <p className="mx-auto mt-5 max-w-md text-pretty leading-relaxed text-muted-foreground md:mx-0">
              {t("heroSubtitle")}
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start">
              <Button asChild size="lg" className="brand-gradient border-0 text-white glow-brand">
                <Link href="/signup" className="gap-2">
                  {t("getStarted")}
                  <ArrowRight className="size-4 rtl:rotate-180" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent">
                <Link href="/login">{t("login")}</Link>
              </Button>
            </div>
          </div>

          {/* hero visual */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-3xl border border-border bg-card/70 p-4 shadow-2xl backdrop-blur">
              <ChatPreview />
            </div>
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <h2 className="text-center font-display text-2xl font-bold md:text-3xl">{t("featuresTitle")}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-card/60 p-5 transition-colors hover:border-primary/40"
            >
              <span className="brand-gradient inline-flex size-11 items-center justify-center rounded-xl text-white">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* cta */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card/60 p-10 text-center">
          <div className="pointer-events-none absolute inset-0 -z-10 brand-gradient opacity-10" />
          <h2 className="font-display text-2xl font-bold md:text-3xl">{t("ctaTitle")}</h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">{t("ctaSubtitle")}</p>
          <Button asChild size="lg" className="brand-gradient mt-6 border-0 text-white">
            <Link href="/signup">{t("signup")}</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-sm text-muted-foreground sm:flex-row">
          <Logo size={24} withWordmark />
          <p>{t("footerNote")}</p>
        </div>
      </footer>
    </div>
  )
}

function ChatPreview() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 border-b border-border pb-3">
        <span
          className="flex size-10 items-center justify-center rounded-full font-semibold text-white"
          style={{ backgroundImage: "linear-gradient(135deg,#e0218a,#ff6f91)" }}
        >
          LH
        </span>
        <div>
          <p className="text-sm font-semibold">Laila Hassan</p>
          <p className="text-xs text-emerald-400">online</p>
        </div>
      </div>
      <div className="space-y-2.5">
        <Bubble side="in">Hey! Ready for the launch? 🚀</Bubble>
        <Bubble side="out">Absolutely — Nexa looks incredible.</Bubble>
        <Bubble side="in">Sending you the new mockups now.</Bubble>
        <Bubble side="out">Love the neon gradients ✨</Bubble>
      </div>
    </div>
  )
}

function Bubble({ side, children }: { side: "in" | "out"; children: React.ReactNode }) {
  const out = side === "out"
  return (
    <div className={`flex ${out ? "justify-end" : "justify-start"}`}>
      <span
        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
          out ? "brand-gradient text-white" : "bg-secondary text-secondary-foreground"
        }`}
      >
        {children}
      </span>
    </div>
  )
}
