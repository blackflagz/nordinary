"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { LightColor, LightMotion } from "@/registry/light/lib/light-engine"
import { useLight } from "@/registry/light/hooks/use-light"

export type LightAuraProps = Omit<React.ComponentProps<"div">, "color" | "ref"> & {
  /** Color of the light on hover and focus. A ready-made name or any CSS color. */
  color?: LightColor
  /** Color of the light at rest. */
  rest?: LightColor
  /** How the light moves. */
  motion?: LightMotion
  speed?: number
  /** Size of the dots in pixels. */
  dot?: number
  /** Keep the light on without hovering, for example while an answer is being written. */
  lit?: boolean
}

/** Light around a box: a prompt, an email field, one important panel. Works on dark and on light pages. */
export function LightAura({
  color = "ice",
  rest = "silver",
  motion = "breathe",
  speed = 1,
  dot = 3.2,
  lit = false,
  className,
  children,
  ...props
}: LightAuraProps) {
  const ref = useLight<HTMLDivElement>("aura", { color, rest, motion, speed, dot }, { held: lit })
  return (
    <div
      ref={ref}
      data-slot="light-aura"
      className={cn("light light-aura rounded-3xl", className)}
      {...props}
    >
      {null}
      {children}
    </div>
  )
}
