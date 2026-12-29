"use client"

import * as React from "react"

import { LightCheck, LightMenu, LightTable, type LightColumn } from "@/components/ui/light-lines"
import {
  LightChoose,
  LightFold,
  LightPanel,
  LightPick,
  LightSide,
} from "@/components/ui/light-rooms"

// hours of daylight in Reykjavik (64.15 north) in every week of 2026, from the sunrise equation
const rad = Math.PI / 180
const daylight = (day: number) => {
  const sun = -23.44 * Math.cos((2 * Math.PI * (day + 10.5)) / 365.24)
  const angle =
    (Math.sin(-0.833 * rad) - Math.sin(64.15 * rad) * Math.sin(sun * rad)) /
    (Math.cos(64.15 * rad) * Math.cos(sun * rad))
  return ((2 * Math.acos(Math.min(1, Math.max(-1, angle)))) / rad / 15 + 24) % 24
}
type Week = { id: string; number: number; from: string; hours: number }
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })
const weeks: Week[] = Array.from({ length: 52 }, (_, i) => ({
  id: `week ${i + 1}`,
  number: i + 1,
  from: date.format(Date.UTC(2026, 0, 1 + i * 7)),
  hours: daylight(i * 7 + 3),
}))
const columns: LightColumn<Week>[] = [
  { key: "from", label: "Week from", sort: false },
  { key: "number", label: "Week", num: true, sort: false },
  {
    key: "hours",
    label: "Daylight",
    num: true,
    strong: true,
    sort: false,
    show: (week) => `${week.hours.toFixed(1)} h`,
  },
]
const months = Array.from({ length: 12 }, (_, i) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(Date.UTC(2026, i, 1))
)

export default function Rooms() {
  const [white, setWhite] = React.useState(false)
  const [color, setColor] = React.useState("ice")
  const [what, setWhat] = React.useState("month")
  const [place, setPlace] = React.useState("Reykjavik")
  const [long, setLong] = React.useState(true)
  const [by, setBy] = React.useState("nothing")
  const [month, setMonth] = React.useState("June")
  const [picked, setPicked] = React.useState<string | null>(null)
  const [folds, setFolds] = React.useState("none")
  const [open, setOpen] = React.useState(false)
  const [show, setShow] = React.useState(true)

  const first = months.indexOf(month) * 4.35
  const rows = weeks.slice(Math.round(first), Math.round(first) + 5)
  const week = weeks.find((q) => q.id === picked)
  return (
    <main
      className={`min-h-screen px-6 py-10 text-[15px] ${white ? "bg-white text-black" : "bg-black text-white"}`}
    >
      <div className="mx-auto flex max-w-[1000px] flex-col gap-14 pb-[500px]">
        {show && (
          <div className="grid gap-14 sm:grid-cols-2">
            <LightChoose
              id="choose"
              aria-label="What goes into the file"
              color={color}
              value={what}
              onValueChange={(next) => next !== "never" && setWhat(next)}
              options={[
                { value: "year", label: "The whole year", note: "52 weeks" },
                { value: "month", label: "Only this month", note: month },
                { value: "never", label: "The page says no to this one" },
                { value: "off", label: "Not for you", disabled: true },
              ]}
            />
            <LightFold
              id="fold"
              color={color}
              one
              onOpenChange={(i, on) => setFolds(`${i} ${on ? "open" : "shut"}`)}
              items={[
                {
                  title: "Where do the numbers come from?",
                  content: <p>From the sunrise equation, for 64.15 degrees north.</p>,
                  open: true,
                },
                {
                  title: "What is an hour of daylight?",
                  content: <p>Any hour between sunrise and sunset, clouds or not.</p>,
                },
              ]}
            />
            <div>
              <LightPanel
                id="filter"
                className="w-[272px]"
                label="Filter"
                note={place}
                color={color}
                open={open}
                onOpen={() => setOpen(true)}
                onClose={(how) => {
                  setOpen(false)
                  setBy(how || "outside")
                }}
                actions={[
                  { label: "Show", value: "show", main: true },
                  { label: "Clear", value: "clear", onSelect: () => setLong(false) },
                ]}
              >
                <LightMenu
                  id="place"
                  value={place}
                  onValueChange={setPlace}
                  color={color}
                  items={["Reykjavik", "Akureyri"].map((label) => ({ label, value: label }))}
                />
                <LightCheck checked={long} onCheckedChange={setLong} color={color}>
                  Only long days
                </LightCheck>
              </LightPanel>
            </div>
            <div>
              <LightPick
                id="month"
                label="Month"
                placeholder="Type a month"
                color={color}
                items={months}
                value={month}
                onValueChange={setMonth}
              />
              <LightPick
                id="day"
                className="mt-6"
                label="Week"
                name="week"
                placeholder="Type a day"
                color={color}
                defaultValue="week 23"
                items={weeks.map((q) => ({ value: q.id, label: q.from, note: `${q.number}` }))}
              />
            </div>
          </div>
        )}
        {show && (
          <div id="list">
            <div data-line="" className="flex items-end border-b border-current/40 pb-3">
              <h2 className="text-2xl">{month}</h2>
              <button id="about" type="button" className="ms-auto me-[26px]">
                About this list
              </button>
            </div>
            <LightTable
              id="weeks"
              aria-label="Weeks"
              columns={columns}
              rows={rows}
              rowKey={(q) => q.id}
              picked={picked}
              onPickedChange={setPicked}
              color={color}
            />
          </div>
        )}
        {show && (
          <LightSide
            id="side"
            aria-label="Week"
            table="weeks"
            beside="list"
            color={color}
            onClosed={() => setPicked(null)}
            actions={[
              { label: "Export", main: true, onSelect: () => setBy(`export ${picked}`) },
              { label: "Done", close: true },
            ]}
          >
            {week && (
              <>
                <h3 className="pe-12 text-3xl">{week.hours.toFixed(1)} hours</h3>
                <p>
                  A day in the week from {week.from}, week {week.number} of 52
                </p>
              </>
            )}
          </LightSide>
        )}
        {show && (
          <LightSide id="info" aria-label="About this list" button="about" color={color}>
            <h3 className="pe-12 text-3xl">About this list</h3>
            <p>Daylight in the middle of each week, worked out and not measured.</p>
          </LightSide>
        )}
        <p id="state">
          {what}, {folds}, {by}, {long ? "long" : "all"}, {picked ?? "no row"}
        </p>
        <div className="flex flex-wrap gap-6">
          <button id="white" onClick={() => setWhite(!white)}>
            Turn the page
          </button>
          <button id="orange" onClick={() => setColor(color === "ice" ? "sodium" : "ice")}>
            Other light
          </button>
          <button id="hide" onClick={() => setShow(!show)}>
            Hide everything
          </button>
          <button id="outside" onClick={() => setTimeout(() => setOpen(true))}>
            Open the filter
          </button>
        </div>
      </div>
    </main>
  )
}
