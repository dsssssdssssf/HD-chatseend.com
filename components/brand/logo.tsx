import Image from "next/image"
import { cn } from "@/lib/utils"

export function Logo({
  size = 36,
  withWordmark = false,
  className,
}: {
  size?: number
  withWordmark?: boolean
  className?: string
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src="/logo.png"
        alt="Nexa"
        width={size}
        height={size}
        className="rounded-xl"
        priority
      />
      {withWordmark && (
        <span className="font-display text-xl font-bold tracking-tight brand-gradient-text">Nexa</span>
      )}
    </span>
  )
}
