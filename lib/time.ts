import type { Lang } from "@/lib/i18n"

export function formatTime(ts: number, lang: Lang) {
  return new Date(ts).toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatRelative(ts: number, lang: Lang) {
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return lang === "ar" ? "الآن" : "now"
  if (min < 60) return lang === "ar" ? `${min} د` : `${min}m`
  const hr = Math.floor(min / 60)
  if (hr < 24) return lang === "ar" ? `${hr} س` : `${hr}h`
  const day = Math.floor(hr / 24)
  if (day < 7) return lang === "ar" ? `${day} ي` : `${day}d`
  return new Date(ts).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {
    day: "numeric",
    month: "short",
  })
}
