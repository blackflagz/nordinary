"use client"

import * as React from "react"

import {
  LightDialog,
  LightIcon,
  LightIcons,
  LightInput,
  LightSelect,
  lightToast,
} from "@/components/ui/light-parts"

const places = [
  { value: "file", label: "This file" },
  { value: "all", label: "All files", note: "12" },
  { value: "none", label: "Nothing", disabled: true },
  { value: "old", label: "Old files", note: "3" },
]

export default function Parts() {
  const [tool, setTool] = React.useState(0)
  const [place, setPlace] = React.useState("file")
  const [mail, setMail] = React.useState("")
  const [taken, setTaken] = React.useState("")
  const [asked, setAsked] = React.useState(false)
  const [told, setTold] = React.useState("nothing yet")
  const [white, setWhite] = React.useState(false)
  const [color, setColor] = React.useState("ice")
  const [here, setHere] = React.useState(true)

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", !white)
  }, [white])

  return (
    <main className="bg-background text-foreground min-h-screen px-6 py-10">
      <div className="mx-auto flex max-w-xl flex-col gap-10">
        <p id="state">
          {tool} / {place} / {mail || "no mail"} / {told}
        </p>
        <div className="flex flex-wrap gap-6">
          <button id="white" onClick={() => setWhite(!white)}>
            White
          </button>
          <button id="orange" onClick={() => setColor("#ff7a1a")}>
            Orange
          </button>
          <button id="hide" onClick={() => setHere(!here)}>
            Hide
          </button>
          <button id="reset" onClick={() => setPlace("file")}>
            First place
          </button>
          <button id="wrong" onClick={() => setTaken("This address is taken.")}>
            Taken
          </button>
        </div>
        {here && (
          <>
            <LightIcons
              id="tools"
              aria-label="Tools"
              color={color}
              active={tool}
              // the third one is not allowed today
              onActiveChange={(i) => i !== 2 && setTool(i)}
              items={[
                { name: "search", label: "Search" },
                { name: "download", label: "Save" },
                { name: "trash", label: "Delete" },
                { name: "bell", label: "Remind me" },
              ]}
            />
            <button id="lone" className="self-start" aria-label="Settings">
              <LightIcon name="settings" on={tool === 1} color={color} />
            </button>
            <LightInput
              id="mail"
              name="mail"
              type="email"
              label="Email"
              placeholder="you@example.com"
              color={color}
              error={taken}
              check={(words) => (words.includes("@") ? "" : "There is no @ in it.")}
              onValueChange={(words) => {
                setMail(words)
                setTaken("")
              }}
            />
            <LightSelect
              id="place"
              name="place"
              label="Where"
              color={color}
              options={places}
              value={place}
              onValueChange={setPlace}
            />
            <div className="flex gap-6">
              <button id="ask" onClick={() => setAsked(true)}>
                Delete the file
              </button>
              <button
                id="tell"
                onClick={() =>
                  lightToast("Your file is on its way", {
                    action: "Cancel",
                    time: 3,
                    onAction: () => setTold("cancelled"),
                  })
                }
              >
                Send
              </button>
            </div>
            <LightDialog
              id="sure"
              open={asked}
              title="Delete this file?"
              color="neon"
              actions={[
                { label: "Delete", value: "yes", main: true },
                { label: "Keep it", autoFocus: true },
              ]}
              onClose={(by) => {
                setAsked(false)
                setTold(by === "yes" ? "deleted" : "kept")
              }}
            >
              The file goes away for everyone.
            </LightDialog>
          </>
        )}
      </div>
    </main>
  )
}
