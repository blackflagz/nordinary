"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { LightColor } from "@/registry/light/lib/light-engine"
import { useLight } from "@/registry/light/hooks/use-light"

export type LightRowProps = Omit<React.ComponentProps<"div">, "color" | "ref"> & {
  /** The chosen row is made of light. The others are plain. */
  active?: boolean
  /** A ready-made name or any CSS color. */
  color?: LightColor
  /** Size of the dots in pixels. */
  dot?: number
}

/** The chosen row of a list. Use it for one row at a time. Not for <tr>. */
export function LightRow({
  active = false,
  color = "ice",
  dot = 3.2,
  className,
  children,
  ...props
}: LightRowProps) {
  const ref = useLight<HTMLDivElement>(
    "bars",
    { values: [1], on: 0, color, dot, gap: 0, radius: 12, solid: 42, pour: 20 },
    { enabled: active }
  )
  return (
    <div
      ref={ref}
      data-slot="light-row"
      data-active={active || undefined}
      className={cn("rounded-xl", active && "light light-bars text-neutral-950", className)}
      {...props}
    >
      {null}
      {children}
    </div>
  )
}
