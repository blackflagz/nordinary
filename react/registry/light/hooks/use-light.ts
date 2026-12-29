"use client"

import * as React from "react"

import {
  createLight,
  type LightHandle,
  type LightKind,
  type LightOptions,
} from "@/registry/light/lib/light-engine"

const same = (a: unknown, b: unknown) =>
  Object.is(a, b) ||
  (Array.isArray(a) &&
    Array.isArray(b) &&
    a.length === b.length &&
    a.every((v, i) => Object.is(v, b[i])))

/**
 * Puts a light on any element.
 *
 *   const ref = useLight<HTMLAnchorElement>("button", { color: "ice" })
 *   <a ref={ref} href="/start" className="light light-button">Start</a>
 */
export function useLight<T extends HTMLElement = HTMLElement>(
  kind: LightKind,
  options: LightOptions,
  { enabled = true, held = false }: { enabled?: boolean; held?: boolean } = {}
) {
  const ref = React.useRef<T>(null)
  const handle = React.useRef<LightHandle | null>(null)
  const current = React.useRef<LightOptions>(options)

  // After every render: tell the light only what changed.
  React.useEffect(() => {
    const before = current.current
    current.current = options
    if (!handle.current) return
    const next: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(options)) {
      if (key === "frame" || value === undefined) continue
      if (!same(value, before[key as keyof LightOptions])) next[key] = value
    }
    handle.current.set(next)
  })

  React.useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    const start = Object.fromEntries(
      Object.entries(current.current).filter(([, value]) => value !== undefined)
    ) as LightOptions
    const light = createLight(kind, element, {
      ...start,
      frame: (...values) => current.current.frame?.(...values),
    })
    handle.current = light
    return () => {
      handle.current = null
      light.destroy()
    }
  }, [kind, enabled])

  React.useEffect(() => {
    handle.current?.hold?.(held)
  }, [held, kind, enabled])

  return ref
}
