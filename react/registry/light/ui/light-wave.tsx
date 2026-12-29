"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { LightColor } from "@/registry/light/lib/light-engine"
import {
  createWave,
  type WaveFill,
  type WaveHandle,
  type WaveKind,
  type WaveOptions,
} from "@/registry/light/lib/light-wave"

export type { WaveFill, WaveOptions }

/** Starts one wave on an element and afterwards tells it only what changed. */
function useWave<T extends HTMLElement>(
  kind: WaveKind,
  options: Record<string, unknown>,
  onChange?: (value: never) => void,
  key = ""
) {
  const ref = React.useRef<T>(null)
  const handle = React.useRef<WaveHandle | null>(null)
  const latest = React.useRef({ options, onChange })

  React.useEffect(() => {
    const before = latest.current.options
    latest.current = { options, onChange }
    const next: Record<string, unknown> = {}
    for (const [name, value] of Object.entries(options)) {
      if (value !== undefined && typeof value !== "function" && !Object.is(value, before[name]))
        next[name] = value
    }
    if (handle.current && Object.keys(next).length) handle.current.set(next)
  })

  React.useEffect(() => {
    if (!ref.current) return
    const start = Object.fromEntries(
      Object.entries(latest.current.options).filter(([, value]) => value !== undefined)
    )
    const wave = createWave(kind, ref.current, {
      ...start,
      onChange: (value: never) => latest.current.onChange?.(value),
    })
    handle.current = wave
    return () => {
      handle.current = null
      wave.destroy()
    }
  }, [kind, key])

  return { ref, handle }
}

type Plain<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "color" | "ref" | "children" | "fill" | "open" | "onChange"
>

export type WaveTab =
  | string
  | { label: string; icon?: React.ReactNode; disabled?: boolean; panel?: string }
export type WaveTabsProps = Plain<"div"> &
  WaveOptions & {
    /** The words. icon: any line icon as svg. panel: the id of the part of the page a tab opens. */
    items: WaveTab[]
    "aria-label": string
    active?: number
    defaultActive?: number
    onActiveChange?: (index: number) => void
    /** A choice between settings instead of tabs that open something. */
    choice?: boolean
  }

export function WaveTabs({
  items,
  active,
  defaultActive = 0,
  onActiveChange,
  choice = false,
  color = "ice",
  fill = "flow",
  open = true,
  dot,
  motion,
  className,
  ...props
}: WaveTabsProps) {
  const [first] = React.useState(active ?? defaultActive)
  const list = items.map((item) => (typeof item === "string" ? { label: item } : item))
  const words = list.map((item) => item.label).join("\n")
  const { ref } = useWave<HTMLDivElement>(
    "tabs",
    { active: active ?? first, color, fill, open, dot, motion },
    onActiveChange,
    words
  )
  return (
    <div
      ref={ref}
      role={choice ? "radiogroup" : "tablist"}
      data-slot="wave-tabs"
      className={cn("light-wave-tabs", className)}
      {...props}
    >
      {list.map((item, i) => (
        <button
          key={item.label}
          type="button"
          role={choice ? "radio" : "tab"}
          disabled={"disabled" in item ? item.disabled : undefined}
          aria-controls={"panel" in item ? item.panel : undefined}
          aria-selected={choice ? undefined : i === first}
          aria-checked={choice ? i === first : undefined}
        >
          {"icon" in item ? item.icon : null}
          {item.label}
        </button>
      ))}
    </div>
  )
}

export type WaveAction = {
  label: string
  icon?: React.ReactNode
  disabled?: boolean
  onClick?: React.MouseEventHandler<HTMLButtonElement>
}
export type WaveActionsProps = Plain<"div"> &
  WaveOptions & {
    /** Buttons that do something. The wave rests on the first one, so put the main one first. */
    items: WaveAction[]
    "aria-label": string
    /** Color while nobody points at it. */
    rest?: LightColor
  }

export function WaveActions({
  items,
  color = "ice",
  rest = "silver",
  fill = "flow",
  open = true,
  dot,
  motion,
  className,
  ...props
}: WaveActionsProps) {
  const { ref } = useWave<HTMLDivElement>(
    "actions",
    { color, rest, fill, open, dot, motion },
    undefined,
    String(items.length)
  )
  return (
    <div
      ref={ref}
      role="group"
      data-slot="wave-actions"
      className={cn("light-wave-tabs is-actions", className)}
      {...props}
    >
      {items.map((item, i) => (
        <button key={i} type="button" disabled={item.disabled} onClick={item.onClick}>
          {item.icon}
          {item.label}
        </button>
      ))}
    </div>
  )
}

export type WaveEdgeProps = Omit<WaveActionsProps, "items" | "rest"> & {
  /** main: the one the light rests on. color: its own color, others are silver. */
  items: (WaveAction & { main?: boolean; color?: LightColor; autoFocus?: boolean })[]
}

/** The last thing in a box: the box's own bottom edge becomes its buttons. The box needs no bottom padding and
    `overflow: visible`. Side padding other than 46px: pass it as style={{ "--pad": "32px" }}. */
export function WaveEdge({
  items,
  color = "ice",
  fill = "flow",
  open = true,
  dot,
  motion,
  className,
  ...props
}: WaveEdgeProps) {
  const { ref } = useWave<HTMLDivElement>(
    "edge",
    { color, fill, open, dot, motion },
    undefined,
    String(items.length)
  )
  return (
    <div
      ref={ref}
      role="group"
      data-slot="wave-edge"
      className={cn("light-edge", className)}
      {...props}
    >
      {items.map((item, i) => (
        <button
          key={i}
          type="button"
          disabled={item.disabled}
          autoFocus={item.autoFocus}
          onClick={item.onClick}
          data-main={item.main ? "" : undefined}
          data-color={typeof item.color === "string" ? item.color : undefined}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </div>
  )
}

export type WaveArrowProps = Plain<"button"> &
  WaveOptions & {
    "aria-label": string
    /** Points to the left. */
    back?: boolean
    /** Keeps it lit without pointing at it. */
    lit?: boolean
  }

/** Wider than 60 px it becomes a longer arrow. */
export function WaveArrow({
  back = false,
  lit = false,
  color = "ice",
  fill = "flow",
  open = true,
  dot,
  motion,
  className,
  ...props
}: WaveArrowProps) {
  const { ref } = useWave<HTMLButtonElement>(
    "arrow",
    { back, on: lit, color, fill, open, dot, motion },
    undefined,
    String(back)
  )
  return (
    <button
      ref={ref}
      type="button"
      data-slot="wave-arrow"
      className={cn("light-wave-arrow", className)}
      {...props}
    />
  )
}

export type WavePairProps = Plain<"div"> &
  WaveOptions & {
    back?: string
    next?: string
    onBack?: () => void
    onNext?: () => void
    backDisabled?: boolean
    nextDisabled?: boolean
  }

export function WavePair({
  back = "Back",
  next = "Next",
  onBack,
  onNext,
  backDisabled,
  nextDisabled,
  color = "ice",
  fill = "flow",
  open = true,
  dot,
  motion,
  className,
  ...props
}: WavePairProps) {
  const { ref } = useWave<HTMLDivElement>("pair", { color, fill, open, dot, motion })
  return (
    <div ref={ref} data-slot="wave-pair" className={cn("light-wave-pair", className)} {...props}>
      <button type="button" disabled={backDisabled} onClick={onBack}>
        {back}
      </button>
      <button type="button" disabled={nextDisabled} onClick={onNext}>
        {next}
      </button>
    </div>
  )
}

export type WaveToggleProps = Omit<Plain<"input">, "type" | "size"> &
  WaveOptions & {
    children?: React.ReactNode
    onCheckedChange?: (checked: boolean) => void
  }

export function WaveToggle({
  children,
  checked,
  onCheckedChange,
  color = "ice",
  fill = "flow",
  open = true,
  dot,
  motion,
  className,
  ...props
}: WaveToggleProps) {
  const { ref, handle } = useWave<HTMLLabelElement>("toggle", { color, fill, open, dot, motion })
  React.useEffect(() => handle.current?.sync?.(), [checked, handle])
  return (
    <label ref={ref} data-slot="wave-toggle" className={cn("light-wave-toggle", className)}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onCheckedChange?.(event.target.checked)}
        {...props}
      />
      <span>{children}</span>
    </label>
  )
}

export type WaveSliderProps = Omit<Plain<"input">, "type" | "size" | "value" | "defaultValue"> &
  WaveOptions & {
    label: string
    value?: number
    defaultValue?: number
    onValueChange?: (value: number) => void
    /** With a speaker that mutes. */
    sound?: boolean
    /** How the number is written. */
    format?: (value: number) => string
  }

export function WaveSlider({
  label,
  value,
  defaultValue,
  onValueChange,
  sound = false,
  format,
  color = "ice",
  fill = "flow",
  open = true,
  dot,
  motion,
  className,
  ...props
}: WaveSliderProps) {
  const id = React.useId()
  const { ref, handle } = useWave<HTMLDivElement>(
    "slider",
    { sound, format, color, fill, open, dot, motion },
    undefined,
    String(sound)
  )
  React.useEffect(() => handle.current?.sync?.(), [value, handle])
  return (
    <div ref={ref} data-slot="wave-slider" className={cn("light-wave-slider", className)}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={(event) => onValueChange?.(Number(event.target.value))}
        {...props}
      />
    </div>
  )
}

export type WaveColorsProps = Plain<"div"> &
  Omit<WaveOptions, "color"> & {
    "aria-label": string
    /** Ready-made names or any CSS colors. */
    colors?: LightColor[]
    /** Words for screen readers, for example { "#1d174a": "Night" }. */
    names?: Record<string, string>
    value?: LightColor
    defaultValue?: LightColor
    onValueChange?: (color: string) => void
    /** The last place is any color you like. */
    own?: boolean
  }

export function WaveColors({
  colors,
  names,
  value,
  defaultValue = "ice",
  onValueChange,
  own = true,
  fill = "flow",
  open = true,
  dot,
  motion,
  className,
  ...props
}: WaveColorsProps) {
  const [first] = React.useState(value ?? defaultValue)
  const [start] = React.useState({ colors, names })
  const { ref } = useWave<HTMLDivElement>(
    "colors",
    { ...start, own, value: value ?? first, fill, open, dot, motion },
    onValueChange,
    String(own)
  )
  return (
    <div
      ref={ref}
      role="radiogroup"
      data-slot="wave-colors"
      className={cn("light-wave-colors", className)}
      {...props}
    />
  )
}
