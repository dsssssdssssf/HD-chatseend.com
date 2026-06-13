"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { useApp } from "@/components/providers/app-provider"
import { Logo } from "@/components/brand/logo"
import { LanguageToggle } from "@/components/brand/language-toggle"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { t, login, signup, ready, currentUser } = useApp()
  const router = useRouter()
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (ready && currentUser) router.replace("/chat")
  }, [ready, currentUser, router])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (mode === "signup" && (!name.trim() || !username.trim() || !email.trim() || !password)) {
      setError(t("fillAllFields"))
      return
    }
    if (mode === "login" && (!email.trim() || !password)) {
      setError(t("fillAllFields"))
      return
    }
    setBusy(true)
    const res =
      mode === "login"
        ? login(email, password)
        : signup({ name, username: username.replace(/[^a-zA-Z0-9_]/g, ""), email, password })
    if (!res.ok) {
      setError(t(res.error))
      setBusy(false)
      return
    }
    router.replace("/chat")
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background px-5 py-10">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 start-1/3 size-[30rem] rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute bottom-0 end-1/4 size-[26rem] rounded-full bg-accent/20 blur-[120px]" />
      </div>

      <div className="absolute end-5 top-5">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link href="/">
            <Logo size={48} />
          </Link>
          <h1 className="mt-4 font-display text-2xl font-bold">
            {mode === "login" ? t("welcomeBack") : t("createAccount")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("tagline")}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-card/70 p-6 backdrop-blur"
        >
          {mode === "signup" && (
            <>
              <Field
                id="name"
                label={t("name")}
                value={name}
                onChange={setName}
                autoComplete="name"
              />
              <div className="space-y-1.5">
                <Label htmlFor="username">{t("username")}</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  dir="ltr"
                  placeholder="username"
                />
                <p className="text-xs text-muted-foreground">{t("usernameHint")}</p>
              </div>
            </>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              dir="ltr"
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">{t("password")}</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              dir="ltr"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">{error}</p>
          )}

          <Button
            type="submit"
            disabled={busy}
            className="brand-gradient w-full border-0 text-white"
            size="lg"
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {mode === "login" ? t("loginCta") : t("signupCta")}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            {mode === "login" ? t("noAccount") : t("haveAccount")}{" "}
            <Link
              href={mode === "login" ? "/signup" : "/login"}
              className="font-semibold text-primary hover:underline"
            >
              {mode === "login" ? t("signup") : t("login")}
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

function Field({
  id,
  label,
  value,
  onChange,
  autoComplete,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  autoComplete?: string
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} />
    </div>
  )
}
