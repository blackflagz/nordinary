"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLine } from "@/registry/light/hooks/use-line"
import { createLightChart } from "@/registry/light/lib/light-chart"
import type { LightColor } from "@/registry/light/lib/light-engine"

export type LightChartValue = number | null | { value: number | null; count?: number }
export type LightChartProps = Omit<
  React.ComponentProps<"div">,
  "color" | "ref" | "children" | "onChange"
> & {
  /** Says what the chart is, for screen readers. */
  "aria-label": string
  /** One number for each day, from 0 up. null = nothing that day. */
  values: LightChartValue[]
  /** The day of the first number, "2026-01-01". */
  start?: string
  /** Words instead of days. Then there is no start. */
  labels?: string[]
  /** The first and the last day that are open. Leave it out and the chart keeps track by itself. */
  range?: [number, number]
  defaultRange?: [number, number]
  onRangeChange?: (range: [number, number]) => void
  /** False: only the line, without the part below that can be dragged. */
  strip?: boolean
  /** The day that is read when nobody points at one. */
  mark?: number | null
  /** Someone clicked a day. */
  onPick?: (day: number) => void
  format?: (value: number) => string
  /** The numbers at the side. */
  short?: (value: number) => string
  /** The second line, made from count: "12 orders". */
  note?: (count: number) => string
  /** The language of days and months, "en-GB". */
  lang?: string
  /** Its own words, for other languages. */
  words?: {
    week?: (day: string) => string
    none?: string
    days?: (count: number) => string
    first?: string
    last?: string
    day?: string
  }
  /** A ready-made name or any CSS color. */
  color?: LightColor
}

/** A line chart. Below it are all the days there are: drag the light there, or its two sides. Give it any height from 220 px. */
export function LightChart({
  values,
  start,
  labels,
  range,
  defaultRange,
  onRangeChange,
  strip = true,
  mark,
  onPick,
  format,
  short,
  note,
  lang,
  words,
  color = "ice",
  className,
  ...props
}: LightChartProps) {
  const [first] = React.useState(defaultRange)
  const { ref } = useLine<HTMLDivElement>(
    createLightChart,
    {
      values,
      start,
      labels,
      range: range ?? first,
      strip,
      mark,
      format,
      short,
      note,
      lang,
      words,
      color,
      onPick,
      onChange: onRangeChange,
      // a new way to write the numbers draws the chart again
      look: [format?.(1234.5), short?.(1234.5), note?.(2)].join(),
    },
    String(strip)
  )
  return (
    <div ref={ref} data-slot="light-chart" className={cn("light-chart", className)} {...props} />
  )
}
