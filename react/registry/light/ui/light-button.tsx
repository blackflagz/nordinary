"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { LightColor, LightMotion } from "@/registry/light/lib/light-engine"
import { useLight } from "@/registry/light/hooks/use-light"

export type LightButtonProps = Omit<React.ComponentProps<"button">, "color" | "ref"> & {
  /** Color of the light on hover and focus. A ready-made name or any CSS color. */
  color?: LightColor
  /** Color of the light at rest. */
  rest?: LightColor
  /** How the light moves. */
  motion?: LightMotion
  /** 1 is one calm breath every 5.8 seconds. */
  speed?: number
  /** Size of the dots in pixels. */
  dot?: number
  /** Keep the light on without hovering. */
  lit?: boolean
  /** "small" is for a row of actions: 36 px high with a short light. "big" needs room around it. */
  size?: "big" | "small"
  /** Only with size="small": just words, until you point at it. For the second and third action in a row. */
  quiet?: boolean
}

/** A button that is its own light. Works on dark and on light pages. */
export function LightButton({
  color = "ice",
  rest = "silver",
  motion = "breathe",
  speed = 1,
  dot,
  lit = false,
  size = "big",
  quiet = false,
  type = "button",
  className,
  children,
  ...props
}: LightButtonProps) {
  const small = size === "small"
  const ref = useLight<HTMLButtonElement>(
    small ? "small" : "button",
    small ? { color, rest, quiet, dot } : { color, rest, motion, speed, dot },
    { held: lit }
  )
  return (
    <button
      ref={ref}
      type={type}
      data-slot="light-button"
      data-quiet={small && quiet ? "" : undefined}
      className={cn(
        small
          ? "light light-small select-none"
          : "light light-button inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-7 text-base font-semibold whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--l-word,#fff)] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {null}
      {children}
    </button>
  )
}
