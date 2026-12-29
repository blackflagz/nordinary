"use client"

import * as React from "react"

import type { LineHandle } from "@/registry/light/lib/light-lines"

type Options = Record<string, unknown>

/** The same words and numbers? A function never counts as a change: the newest one is always the one that runs. */
const same = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b) || (typeof a === "function" && typeof b === "function")) return true
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const one = Object.entries(a)
  return (
    one.length === Object.keys(b).length &&
    one.every(([name, value]) => same(value, (b as Options)[name]))
  )
}

/** Starts a part once and afterwards tells it only what changed. A new key starts it again. */
export function useLine<T extends HTMLElement>(
  create: (element: T, options: Options) => LineHandle,
  options: Options,
  key = ""
) {
  const ref = React.useRef<T>(null)
  const handle = React.useRef<LineHandle | null>(null)
  const latest = React.useRef(options)

  React.useEffect(() => {
    const before = latest.current
    latest.current = options
    if (!handle.current) return
    const next: Options = {}
    for (const [name, value] of Object.entries(options))
      if (value !== undefined && typeof value !== "function" && !same(value, before[name]))
        next[name] = value
    if (Object.keys(next).length) handle.current.set(next)
  })

  React.useEffect(() => {
    if (!ref.current) return
    const start: Options = {}
    for (const [name, value] of Object.entries(latest.current)) {
      if (typeof value === "function")
        start[name] = (...given: unknown[]) =>
          (latest.current[name] as ((...all: unknown[]) => unknown) | undefined)?.(...given)
      else if (value !== undefined) start[name] = value
    }
    const part = create(ref.current, start)
    handle.current = part
    return () => {
      handle.current = null
      part.destroy()
    }
  }, [create, key])

  return { ref, handle }
}
