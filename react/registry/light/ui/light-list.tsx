"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  createLightList,
  type LightListHandle,
  type LightListItem,
} from "@/registry/light/lib/light-list"
import type { LightColor } from "@/registry/light/lib/light-engine"

export type { LightListItem }

export type LightListProps = Omit<React.ComponentProps<"div">, "color" | "ref" | "children"> & {
  items: LightListItem[]
  /** Says what the list is, for screen readers. */
  "aria-label": string
  /** Which row is open. Leave it out and the list keeps track by itself. */
  active?: number
  defaultActive?: number
  onActiveChange?: (index: number) => void
  /** A ready-made name or any CSS color. */
  color?: LightColor
  /** How numbers are written, for example as money. */
  format?: (value: number) => string
  /** Long names of the numbers in a series, for example "December 2010". */
  points?: string[]
  /** Short names under the light, for example "D". */
  ticks?: string[]
  /** No first and no last row. On by itself from 15 rows. */
  loop?: boolean
  /** False leaves the wheel to the page. Dragging, clicking and the keyboard still work. */
  wheel?: boolean
  /** Size of the dots in pixels. */
  dot?: number
}

const plain = (value: number) => Math.round(value).toLocaleString("en-US")

/** A list that runs away above and below its open row. Scroll it and the row in the middle opens. Works on dark and on light pages. */
export function LightList({
  items,
  active,
  defaultActive = 0,
  onActiveChange,
  color = "ice",
  format = plain,
  points,
  ticks,
  loop,
  wheel = true,
  dot,
  className,
  ...props
}: LightListProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const light = React.useRef<LightListHandle | null>(null)
  const id = React.useId()
  const latest = React.useRef({ format, onActiveChange })
  React.useEffect(() => {
    latest.current = { format, onActiveChange }
  })

  // Lists written inside the page are new on every render. Only a real change reaches the light.
  const content = React.useMemo(
    () => JSON.stringify([items, points, ticks, loop]),
    [items, points, ticks, loop]
  )
  const listKey = content + format(1234.5)
  const list = React.useMemo(
    () => ({ items, points: points ?? null, ticks: ticks ?? null, loop: loop ?? null }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [listKey]
  )
  const start = React.useRef({ ...list, active: active ?? defaultActive, color, wheel, dot })

  React.useEffect(() => {
    if (!ref.current) return
    const handle = createLightList(ref.current, {
      ...start.current,
      format: (value) => latest.current.format(value),
      onChange: (index) => {
        start.current.active = index
        latest.current.onActiveChange?.(index)
      },
    })
    light.current = handle
    return () => {
      light.current = null
      handle.destroy()
    }
  }, [])

  // tells the light only what changed
  const update = (options: Partial<typeof start.current>) => {
    const old = start.current as Record<string, unknown>
    const next = Object.entries(options).filter(([key, value]) => !Object.is(old[key], value))
    if (!next.length) return
    const changed = Object.fromEntries(next)
    Object.assign(start.current, changed)
    light.current?.set(changed)
  }
  React.useEffect(() => update(list), [list])
  React.useEffect(() => update({ color, wheel, dot }), [color, wheel, dot])
  React.useEffect(() => {
    if (active !== undefined) update({ active })
  }, [active])

  return (
    <div
      ref={ref}
      role="listbox"
      tabIndex={0}
      data-slot="light-list"
      className={cn("light-list w-full", className)}
      {...props}
    >
      <div className="light-list-names">
        {items.map((item, i) => (
          <div key={i} id={`${id}-${i}`} role="option" aria-selected={i === (active ?? defaultActive)}>
            {[item.label, item.text ?? (item.value === undefined ? "" : format(item.value))]
              .filter(Boolean)
              .join(", ")}
          </div>
        ))}
      </div>
    </div>
  )
}
