"use client"

import * as React from "react"

import { Clock, File, Settings2 } from "lucide-react"

import {
  WaveActions,
  WaveArrow,
  WaveColors,
  WaveEdge,
  WavePair,
  WaveSlider,
  WaveTabs,
  WaveToggle,
  type WaveFill,
} from "@/components/ui/light-wave"

const fills: WaveFill[] = ["flow", "tide", "solid"]

/** Every wave, wired the way an app does it: some are controlled, some keep track by themselves. */
export default function Page() {
  const [tab, setTab] = React.useState(1)
  const [volume, setVolume] = React.useState(64)
  const [sound, setSound] = React.useState(true)
  const [color, setColor] = React.useState("ice")
  const [fill, setFill] = React.useState(0)
  const [white, setWhite] = React.useState(false)
  const [step, setStep] = React.useState(1)
  const [show, setShow] = React.useState(true)
  const [saved, setSaved] = React.useState(0)
  const [kept, setKept] = React.useState(0)
  const look = { color, fill: fills[fill] }

  return (
    <main
      className={
        "min-h-screen px-5 py-16 " + (white ? "bg-white text-neutral-950" : "bg-neutral-950 text-white")
      }
    >
      <div className="mx-auto grid max-w-[460px] gap-14">
        <WaveTabs
          id="tabs"
          aria-label="Pages"
          items={["Overview", { label: "Activity", panel: "activity" }, "Files", "People"]}
          active={tab}
          onActiveChange={setTab}
          {...look}
        />
        <p id="activity">Twelve new files this week.</p>
        <WaveTabs
          id="icons"
          aria-label="Export"
          items={[
            { label: "File", icon: <File /> },
            { label: "Columns", icon: <Settings2 /> },
            { label: "Time", icon: <Clock /> },
          ]}
          {...look}
        />
        <WaveActions
          id="actions"
          aria-label="This export"
          items={[
            { label: saved ? `Exported ${saved}` : "Export", onClick: () => setSaved((n) => n + 1) },
            { label: "Delete" },
            { label: "Copy", disabled: true },
          ]}
          {...look}
        />
        <section id="box" className={"rounded-3xl px-[46px] pt-8 " + (white ? "bg-neutral-100" : "bg-[#0d0f12]")}>
          <p id="kept" className="mb-8">{kept ? `Kept ${kept}` : "Delete this export?"}</p>
          <WaveEdge
            id="edge"
            aria-label="Delete this export?"
            color="neon"
            items={[{ label: "Delete", main: true }, { label: "Keep it", onClick: () => setKept((n) => n + 1) }]}
          />
        </section>
        <div className="flex items-center justify-between">
          <WaveArrow id="left" aria-label="Earlier" back onClick={() => setTab((n) => Math.max(0, n - 1))} {...look} />
          <WaveArrow id="right" aria-label="Later" onClick={() => setTab((n) => Math.min(3, n + 1))} {...look} />
          <WaveArrow aria-label="Continue" className="w-[104px]" {...look} />
        </div>
        <WaveToggle id="sound" checked={sound} onCheckedChange={setSound} {...look}>
          {sound ? "Sound on" : "Sound off"}
        </WaveToggle>
        <WaveSlider id="volume" label="Volume" sound min={0} max={100} value={volume} onValueChange={setVolume} {...look} />
        <output id="volume-now" className="sr-only">{volume}</output>
        {show && <WaveSlider label="Rows" min={10} max={200} step={10} defaultValue={50} format={(n) => `${n} rows`} {...look} />}
        <WaveColors id="colors" aria-label="Color" value={color} onValueChange={setColor} fill={look.fill} />
        <WavePair
          id="pair"
          onBack={() => setStep(step - 1)}
          onNext={() => setStep(step + 1)}
          backDisabled={step === 1}
          nextDisabled={step === 3}
          {...look}
        />
        <p id="step">Step {step} of 3</p>
        <WaveTabs id="fill" choice aria-label="Inside the shape" items={["Flow", "Tide", "Solid"]} active={fill} onActiveChange={setFill} {...look} />
        <div className="flex gap-6">
          <button id="white" onClick={() => setWhite(!white)}>Turn the page</button>
          <button id="half" onClick={() => setVolume(50)}>Half volume</button>
          <button id="hide" onClick={() => setShow(!show)}>Hide the rows</button>
        </div>
      </div>
    </main>
  )
}
