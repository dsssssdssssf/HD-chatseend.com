import type { Presence, User } from "@/lib/store"
import { initials } from "@/lib/store"
import { cn } from "@/lib/utils"

const presenceColor: Record<Presence, string> = {
  online: "bg-emerald-400",
  away: "bg-amber-400",
  offline: "bg-muted-foreground/50",
}

export function UserAvatar({
  user,
  size = 44,
  showPresence = false,
  className,
}: {
  user: Pick<User, "name" | "avatarColor" | "avatarUrl" | "presence">
  size?: number
  showPresence?: boolean
  className?: string
}) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      {user.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.avatarUrl || "/placeholder.svg"}
          alt={user.name}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="flex h-full w-full items-center justify-center rounded-full font-semibold text-white"
          style={{ backgroundImage: user.avatarColor, fontSize: size * 0.38 }}
        >
          {initials(user.name)}
        </span>
      )}
      {showPresence && (
        <span
          className={cn(
            "absolute bottom-0 end-0 rounded-full ring-2 ring-card",
            presenceColor[user.presence],
          )}
          style={{ width: size * 0.28, height: size * 0.28 }}
        />
      )}
    </span>
  )
}
