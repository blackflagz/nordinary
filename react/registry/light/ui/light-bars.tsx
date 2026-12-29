"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { LightColor } from "@/registry/light/lib/light-engine"
import { useLight } from "@/registry/light/hooks/use-light"

export type LightBarsItem = {
  /** Name under the bar. */
  label: string
  value: number
  /** Text on the bar. The value itself when left out. */
  text?: string
}

export type LightBarsProps = Omit<React.ComponentProps<"div">, "color" | "ref"> & {
  data: LightBarsItem[]
  /** The value of a full bar. The highest value when left out. */
  max?: number
  /** Which bar is chosen. Only that one has a color. */
  active?: number
  onActiveChange?: (index: number) => void
  /** A ready-made name or any CSS color. */
  color?: LightColor
  /** Space between the bars in pixels. */
  gap?: number
  /** Rounding of the bars in pixels. */
  radius?: number
  /** Size of the dots in pixels. */
  dot?: number
}

/** A bar chart made of light. The light stays inside each bar. */
export function LightBars({
  data,
  max,
  active = -1,
  onActiveChange,
  color = "ice",
  gap = 8,
  radius = 12,
  dot = 3.2,
  className,
  ...props
}: LightBarsProps) {
  const [near, setNear] = React.useState(-1)
  const words = React.useRef<(HTMLSpanElement | null)[]>([])
  const names = React.useRef<(HTMLSpanElement | null)[]>([])
  const full = max ?? Math.max(1e-9, ...data.map((item) => item.value))
  const ref = useLight<HTMLDivElement>("bars", {
    values: data.map((item) => Math.min(1, Math.max(0, item.value / full))),
    on: active,
    // pointing only tints a bar, a click chooses it
    near: onActiveChange ? near : -1,
    color,
    gap,
    radius,
    dot,
    solid: 56,
    pour: 0.62,
    // The number travels with the top of its bar. A bar too short for it carries the number above.
    // When the bars are too thin for their words, only the chosen bar keeps them.
    frame: (tops) => {
      const height = ref.current?.offsetHeight ?? 0
      const room = words.current[0]?.parentElement?.offsetWidth ?? 0
      const fits = words.current.every((word) => !word || word.offsetWidth <= room - 2)
      const named = names.current.every((name) => !name || name.offsetWidth <= room + gap - 2)
      ;(tops as number[]).forEach((top, i) => {
        const word = words.current[i]
        if (!word) return
        const inside = fits && top * height > 38
        word.style.transform = `translate(-50%, ${(1 - top) * height + (inside ? 10 : -26)}px)`
        word.style.color = inside ? `var(${i === active ? "--l-ink" : "--l-ink-rest"}, #050505)` : ""
        word.style.opacity = fits || i === active ? "1" : "0"
        const name = names.current[i]
        if (name) name.style.opacity = named || i === active ? "1" : "0"
      })
    },
  })
  // a finger that slides across the bars reads each one, and the page still scrolls up and down
  const slide = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" || !onActiveChange || !data.length) return
    const box = event.currentTarget.getBoundingClientRect()
    const i = Math.floor(((event.clientX - box.left) / box.width) * data.length)
    const next = Math.min(data.length - 1, Math.max(0, i))
    if (next !== active) onActiveChange(next)
  }
  return (
    <div data-slot="light-bars" className={cn("h-80 w-full", className)} {...props}>
      <div
        ref={ref}
        onPointerMove={slide}
        className="light light-bars grid h-[calc(100%-2rem)] w-full touch-pan-y"
        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`, columnGap: gap }}
      >
        {data.map((item, i) => (
          <button
            key={item.label + i}
            type="button"
            aria-pressed={onActiveChange ? i === active : undefined}
            aria-label={`${item.label}: ${item.text ?? item.value}`}
            onPointerEnter={(event) => event.pointerType === "mouse" && setNear(i)}
            onPointerLeave={() => setNear(-1)}
            onClick={() => onActiveChange?.(i)}
            className="group relative h-full rounded-xl text-center outline-none after:absolute after:inset-x-[28%] after:-bottom-1.5 after:h-0.5 after:rounded-full after:bg-[var(--l-word,#fff)] after:opacity-0 focus-visible:after:opacity-100"
          >
            <span
              ref={(node) => {
                words.current[i] = node
              }}
              className="absolute top-0 left-1/2 w-max text-sm font-medium tabular-nums opacity-0"
            >
              {item.text ?? item.value}
            </span>
            <span
              ref={(node) => {
                names.current[i] = node
              }}
              className="absolute -bottom-7 left-1/2 w-max -translate-x-1/2 text-xs text-[color-mix(in_srgb,currentColor_66%,transparent)] group-aria-pressed:text-current sm:text-sm"
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
