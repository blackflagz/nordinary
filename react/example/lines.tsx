"use client"

import * as React from "react"

import { LightChart } from "@/components/ui/light-chart"
import {
  LightCheck,
  LightHints,
  LightMenu,
  LightPages,
  LightSearch,
  LightTable,
  type LightColumn,
  type LightSort,
} from "@/components/ui/light-lines"

// hours of daylight in Reykjavik (64.15 north) on every day of 2026, from the sunrise equation
const rad = Math.PI / 180
const hours = Array.from({ length: 365 }, (_, day) => {
  const sun = -23.44 * Math.cos((2 * Math.PI * (day + 10.5)) / 365.24)
  const angle =
    (Math.sin(-0.833 * rad) - Math.sin(64.15 * rad) * Math.sin(sun * rad)) /
    (Math.cos(64.15 * rad) * Math.cos(sun * rad))
  return Math.round(((2 * Math.acos(Math.min(1, Math.max(-1, angle)))) / rad / 15) * 100) / 100
})
type Week = { id: string; number: number; from: string; hours: number }
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })
const weeks: Week[] = Array.from({ length: 52 }, (_, i) => ({
  id: `week ${i + 1}`,
  number: i + 1,
  from: date.format(Date.UTC(2026, 0, 1 + i * 7)),
  hours: hours.slice(i * 7, i * 7 + 7).reduce((a, b) => a + b) / 7,
}))
const columns: LightColumn<Week>[] = [
  { key: "from", label: "Week from", cut: true, sort: false },
  { key: "number", label: "Week", num: true, first: 1 },
  {
    key: "hours",
    label: "Daylight a day",
    num: true,
    strong: true,
    bar: true,
    show: (week) => `${week.hours.toFixed(1)} h`,
  },
]
const PER = 6

export default function Lines() {
  const [white, setWhite] = React.useState(false)
  const [color, setColor] = React.useState("ice")
  const [ticked, setTicked] = React.useState<string[]>([])
  const [mail, setMail] = React.useState(true)
  const [sort, setSort] = React.useState<LightSort>({ key: "hours", dir: -1 })
  const [page, setPage] = React.useState(0)
  const [picked, setPicked] = React.useState<string | null>(null)
  const [range, setRange] = React.useState<[number, number]>([120, 210])
  const [day, setDay] = React.useState<number | null>(null)
  const [rows, setRows] = React.useState<"here" | "coming" | "none">("here")
  const [show, setShow] = React.useState(true)
  const [said, setSaid] = React.useState("Nothing yet")

  const all = [...weeks].sort(
    (a, b) => (sort.key === "hours" ? a.hours - b.hours : a.number - b.number) * sort.dir
  )
  const open = (id: string) => {
    const i = all.findIndex((week) => week.id === id)
    setPage(Math.floor(i / PER))
    setPicked(id)
  }
  return (
    <main
      className={`min-h-screen px-6 py-10 text-[15px] ${white ? "bg-white text-black" : "bg-black text-white"}`}
    >
      <LightHints color={color} />
      <div className="mx-auto flex max-w-[900px] flex-col gap-12">
        <div className="grid gap-12 sm:grid-cols-2">
          <div id="checks">
            <LightCheck checked={mail} onCheckedChange={setMail} color={color}>
              {mail ? "Mail every week" : "No mail"}
            </LightCheck>
            <LightCheck
              some={ticked.length > 0 && ticked.length < weeks.length}
              checked={ticked.length === weeks.length}
              onCheckedChange={(on) => setTicked(on ? weeks.map((week) => week.id) : [])}
              color={color}
            >
              Every week of the year
            </LightCheck>
            <LightCheck defaultChecked={false} disabled color={color}>
              Not for you
            </LightCheck>
          </div>
          <div className="flex flex-col gap-6">
            <LightMenu
              id="menu"
              className="w-[220px]"
              color={color}
              items={[
                { label: "Copy", note: "Ctrl C", onSelect: () => setSaid("Copied") },
                { label: "Share", disabled: true },
                { label: "Delete", color: "neon", onSelect: () => setSaid("Deleted") },
              ]}
            >
              This year
            </LightMenu>
            <LightMenu
              id="color"
              aria-label="Color"
              className="w-[220px]"
              value={color}
              onValueChange={setColor}
              color={color}
              items={[
                { label: "Electric blue", value: "ice" },
                { label: "Orange", value: "sodium" },
                { label: "Night", value: "#1d174a" },
              ]}
            />
            <p id="said">{said}</p>
          </div>
        </div>
        <LightSearch
          id="search"
          aria-label="Find a week"
          placeholder="Find a week"
          color={color}
          find={(words) => [
            {
              name: "Weeks",
              items: all
                .filter((week) => week.from.toLowerCase().includes(words.toLowerCase()))
                .slice(0, 6)
                .map((week) => ({
                  label: week.from,
                  note: `${week.hours.toFixed(1)} h`,
                  onSelect: () => open(week.id),
                })),
            },
          ]}
        />
        {show && (
          <div id="weeks">
            <LightTable
              aria-label="Weeks of the year"
              columns={columns}
              rows={rows === "none" ? [] : all.slice(page * PER, page * PER + PER)}
              rowKey={(week) => week.id}
              sort={sort}
              onSortChange={(next) => {
                setSort(next)
                setPage(0)
              }}
              picked={picked}
              onPickedChange={setPicked}
              ticks
              ticked={ticked}
              onTickedChange={setTicked}
              amount={(week) => week.hours}
              most={24}
              loading={rows === "coming" && PER}
              empty={
                <>
                  <b>No weeks</b>
                  <p>A year without weeks is hard to find.</p>
                </>
              }
              onEdge={(way) =>
                setPage(Math.min(Math.max(page + way, 0), Math.ceil(weeks.length / PER) - 1))
              }
              color={color}
            />
            <LightPages
              id="pages"
              aria-label="Pages"
              className="mt-5"
              count={Math.ceil(weeks.length / PER)}
              page={page}
              onPageChange={setPage}
              color={color}
            />
          </div>
        )}
        <p id="state">
          {ticked.length} ticked, {picked ?? "none"} open, days {range[0]} to {range[1]}, day{" "}
          {day ?? "none"}
        </p>
        <LightChart
          id="chart"
          aria-label="Hours of daylight"
          values={hours}
          start="2026-01-01"
          range={range}
          onRangeChange={setRange}
          mark={171}
          onPick={setDay}
          format={(value) => `${value.toFixed(1)} hours`}
          short={(value) => `${value} h`}
          color={color}
          style={{ height: 320 }}
        />
        <LightTable
          aria-label="Shortest weeks"
          columns={columns}
          rows={weeks.slice(0, 3)}
          rowKey={(week) => week.id}
          defaultSort={{ key: "hours", dir: -1 }}
          color={color}
        />
        <div className="flex flex-wrap gap-6">
          <button id="white" onClick={() => setWhite(!white)}>
            Turn the page
          </button>
          <button id="summer" onClick={() => setRange([151, 243])}>
            Summer
          </button>
          <button id="hide" onClick={() => setShow(!show)}>
            Hide the table
          </button>
          <button
            id="rows"
            onClick={() =>
              setRows(rows === "here" ? "coming" : rows === "coming" ? "none" : "here")
            }
          >
            Other rows
          </button>
        </div>
      </div>
    </main>
  )
}
