"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { LightColor } from "@/registry/light/lib/light-engine"
import { useLight } from "@/registry/light/hooks/use-light"

type LoadingState = {
  /** Where the light is now, 0 to 100. It runs with the light, not ahead of it. Null while waiting. */
  percent: number | null
  /** True once the light has reached the end. */
  done: boolean
}

export type LightLoadingProps = Omit<
  React.ComponentProps<"button">,
  "color" | "ref" | "value" | "children"
> & {
  /** 0 to 1, or null when nobody knows how long it takes. */
  value: number | null
  /** A ready-made name or any CSS color. */
  color?: LightColor
  speed?: number
  /** Size of the dots in pixels. */
  dot?: number
  /** Mark the words with data-ink: they turn dark where the light passes under them. */
  children?: React.ReactNode | ((state: LoadingState) => React.ReactNode)
}

/** A card that is its own progress. It fills with light, and at the end it is a button. Works on dark and on light pages. */
export function LightLoading({
  value,
  color = "ice",
  speed = 1,
  dot = 3.2,
  className,
  children,
  onClick,
  type = "button",
  ...props
}: LightLoadingProps) {
  const [state, setState] = React.useState<LoadingState>({
    percent: value === null ? null : 0,
    done: false,
  })
  const ref = useLight<HTMLButtonElement>("load", {
    value,
    color,
    speed,
    dot,
    frame: (at, finished) => {
      const percent = value === null ? null : Math.round((at as number) * 100)
      const done = (finished as number) > 0.5
      setState((old) => (old.percent === percent && old.done === done ? old : { percent, done }))
    },
  })
  return (
    <button
      ref={ref}
      type={type}
      data-slot="light-loading"
      aria-busy={!state.done}
      aria-disabled={!state.done}
      onClick={(event) => (state.done ? onClick?.(event) : event.preventDefault())}
      className={cn(
        "light light-load block w-full rounded-3xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--l-word,#fff)]",
        state.done ? "cursor-pointer" : "cursor-default",
        className
      )}
      {...props}
    >
      {null}
      {typeof children === "function" ? children(state) : children}
    </button>
  )
}
