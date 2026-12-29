"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { LightColor, LightMotion } from "@/registry/light/lib/light-engine"
import { useLight } from "@/registry/light/hooks/use-light"

export type LightBackgroundProps = Omit<React.ComponentProps<"section">, "color" | "ref"> & {
  /** A ready-made name or any CSS color. */
  color?: LightColor
  /** How the light moves. */
  motion?: LightMotion
  speed?: number
  /** Size of the dots in pixels. */
  dot?: number
}

/** Light rising behind a whole section. Works on dark and on light pages. */
export function LightBackground({
  color = "ice",
  motion = "breathe",
  speed = 1,
  dot = 3.2,
  className,
  children,
  ...props
}: LightBackgroundProps) {
  const ref = useLight<HTMLElement>("field", { color, motion, speed, dot })
  return (
    <section
      ref={ref}
      data-slot="light-background"
      className={cn("light light-field", className)}
      {...props}
    >
      {null}
      {children}
    </section>
  )
}
