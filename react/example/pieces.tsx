"use client"

import * as React from "react"

import { LightAura } from "@/components/ui/light-aura"
import { LightList } from "@/components/ui/light-list"
import { LightBars } from "@/components/ui/light-bars"
import { LightButton } from "@/components/ui/light-button"
import { LightLoading } from "@/components/ui/light-loading"
import { LightRow } from "@/components/ui/light-row"
import { useLight } from "@/hooks/use-light"

// hours of daylight in Reykjavik on the 21st of each month of 2026
const hours = [6, 9.3, 12.4, 15.8, 19.1, 21.2, 19.1, 15.8, 12.4, 9.2, 5.9, 4.1]
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const year = hours.map((value, i) => ({ label: months[i], value }))
const long = "January February March April May June July August September October November December".split(" ")

export function Pieces() {
  const [value, setValue] = React.useState(0)
  const [clicks, setClicks] = React.useState(0)
  const [downloads, setDownloads] = React.useState(0)
  const [month, setMonth] = React.useState(5)
  const [show, setShow] = React.useState(true)
  const [saved, setSaved] = React.useState(0)
  const link = useLight<HTMLAnchorElement>("button", { color: "neon" })

  React.useEffect(() => {
    if (value >= 1) return
    const timer = setTimeout(() => setValue((v) => Math.min(1, v + 0.13)), 420)
    return () => clearTimeout(timer)
  }, [value])

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-24 px-6 pt-20 pb-32">
      <div className="flex flex-wrap items-center gap-14">
        <LightButton id="count" onClick={() => setClicks((n) => n + 1)}>
          {clicks === 0 ? "Get started" : `Clicked ${clicks}`}
        </LightButton>
        {/* one plain string that changes: the light must survive it */}
        <LightButton id="hide" color="argon" motion="sheen" onClick={() => setShow((s) => !s)}>
          {show ? "Hide the bars" : "Show the bars"}
        </LightButton>
        <LightButton id="off" disabled>
          Not yet
        </LightButton>
        <a
          id="link"
          ref={link}
          href="#bars"
          className="light light-button inline-flex h-12 items-center rounded-xl px-7 font-semibold"
        >
          A link
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-[18px]">
        <LightButton id="save" size="small" onClick={() => setSaved((n) => n + 1)}>
          {saved === 0 ? "Export" : `Exported ${saved}`}
        </LightButton>
        <LightButton id="drop" size="small" quiet>
          Delete
        </LightButton>
        <LightButton id="stop" size="small" disabled>
          Not yet
        </LightButton>
      </div>

      <LightAura id="ask" className="max-w-2xl">
        <input
          placeholder="Your email"
          aria-label="Your email"
          className="w-full bg-transparent px-7 py-6 text-xl outline-none placeholder:text-neutral-400"
        />
      </LightAura>

      <LightLoading
        id="load"
        value={value}
        onClick={() => {
          setDownloads((n) => n + 1)
          setValue(0)
        }}
        className="h-56 max-w-2xl p-7"
      >
        {({ percent, done }) => (
          <span className="flex h-full flex-col justify-between">
            <span data-ink className="w-fit text-xl">
              {done ? "orders.csv is ready" : "Exporting orders"}
            </span>
            <span data-ink className="w-fit pr-2 font-[family-name:var(--light-head)] text-6xl sm:text-7xl">
              {done ? "Download" : `${percent}%`}
            </span>
          </span>
        )}
      </LightLoading>
      <output id="downloads" className="sr-only">
        {downloads}
      </output>

      <div id="bars">
        {show && <LightBars data={year} max={24} active={month} onActiveChange={setMonth} />}
      </div>

      <div id="rows" className="grid">
        {year.slice(4, 8).map((item, i) => (
          <LightRow
            key={item.label}
            active={month === i + 4}
            onPointerEnter={() => setMonth(i + 4)}
            className="flex h-14 items-center justify-between px-5 text-lg"
          >
            <span>{item.label}</span>
            <span className="tabular-nums">{item.value} hours</span>
          </LightRow>
        ))}
      </div>

      {/* written inside the page on purpose: a new list on every render must not disturb it */}
      <LightList
        id="list"
        aria-label="Hours of daylight in Reykjavik"
        items={hours.map((value, i) => ({ label: long[i], value, note: "the 21st" }))}
        format={(n) => `${n.toFixed(1)} h`}
        active={month}
        onActiveChange={setMonth}
        className="h-[34rem]"
      />
    </div>
  )
}
