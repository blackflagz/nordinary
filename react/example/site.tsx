"use client"

import * as React from "react"

import {
  LightSite,
  LightSiteAsk,
  LightSiteColor,
  LightSiteFoot,
  LightSiteJoin,
  LightSiteLists,
  LightSiteNames,
  LightSiteNumbers,
  LightSitePlans,
  LightSiteQuotes,
  LightSiteSay,
  LightSiteShow,
  LightSiteSteps,
  LightSiteTop,
  LightSiteWord,
} from "@/components/ui/light-site"

const links = [
  { label: "Parts", href: "#parts" },
  { label: "Prices", href: "#prices" },
  { label: "Questions", href: "#ask" },
]
// two plain pictures, made here: one for a black page, one for a white one
const picture = (ground: string, line: string, height: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="960"><rect width="1600" height="960" fill="${ground}"/><path d="M80 800H500C600 800 600 ${height} 700 ${height}H1520" fill="none" stroke="${line}" stroke-width="6"/></svg>`
  )}`

export default function Site() {
  const [white, setWhite] = React.useState(false)
  const [color, setColor] = React.useState("ice")
  const [show, setShow] = React.useState(true)
  const [dear, setDear] = React.useState(false)
  const [said, setSaid] = React.useState("nothing yet")

  return (
    <div
      dir="ltr"
      style={{ background: white ? "#fff" : "#050505", color: white ? "#0c0e12" : "#f4f5f6" }}
    >
      <div className="flex flex-wrap gap-4 p-4 text-sm" id="outside">
        <button id="white" onClick={() => setWhite(!white)}>
          Black or white
        </button>
        <button id="orange" onClick={() => setColor("#ff7a1a")}>
          Orange
        </button>
        <button id="dear" onClick={() => setDear(!dear)}>
          Other prices
        </button>
        <button id="hide" onClick={() => setShow(!show)}>
          Take it away
        </button>
        <span id="state">
          {said}, {color}
        </span>
      </div>
      {show && (
        <LightSite color={color} onColorChange={setColor}>
          <LightSiteTop name="Example" links={links} />
          <LightSiteWord>daylight</LightSiteWord>
          <LightSiteSay
            title={["A page on", "one line."]}
            text="Every piece is a component. Put them in any order."
            go={{ label: "Begin", onSelect: () => setSaid("begin") }}
          />
          <LightSiteNames aria-label="Pieces" items={links} />
          <LightSiteShow
            id="parts"
            title="Show it."
            onShow={(index) => setSaid(`picture ${index + 1}`)}
            pictures={[
              {
                label: "Evening",
                note: "The line stands high",
                src: picture("#0b0d10", "#9adcff", 240),
                white: picture("#f2f4f6", "#1d7ad1", 240),
                alt: "A line that rises to the top",
              },
              {
                label: "Morning",
                src: picture("#0b0d10", "#9adcff", 560),
                white: picture("#f2f4f6", "#1d7ad1", 560),
                alt: "A line that rises to the middle",
              },
            ]}
          />
          <LightSiteNumbers
            aria-label="Numbers"
            items={[
              { label: "Pieces", value: 14 },
              { label: "Colors", value: 9 },
              { label: "Packages", value: 0 },
            ]}
          />
          <LightSiteSteps
            title="Two steps."
            onStep={(index) => setSaid(`step ${index + 1}`)}
            steps={[
              { title: "Install", text: "One command.", code: "shadcn add" },
              { title: "Write", text: "One component for each piece." },
            ]}
          />
          <LightSitePlans
            id="prices"
            title={["Pay more,", "stand taller."]}
            periods={["Month", "Year"]}
            first={1}
            onPlan={(index) => setSaid(`plan ${index + 1}`)}
            onPeriod={(index) => setSaid(index ? "by the year" : "by the month")}
            plans={[
              { name: "Small", prices: ["19,90 €", "15 €"], note: "a month" },
              { name: "Medium", prices: [dear ? "720 €" : "490 €", "390 €"], note: "a month" },
              { name: "Large", prices: ["1.200 €", "950 €"], note: "a month" },
            ]}
          />
          <LightSiteLists
            first={1}
            plan="Medium"
            onTake={() => setSaid("taken")}
            lists={[
              ["One website"],
              ["Five websites", "Three people"],
              ["Any number", "Everyone", "Help the same day"],
            ]}
          />
          <LightSiteQuotes
            quotes={[
              { name: "First", words: "The words of one customer." },
              { name: "Second", words: "The words of another one." },
            ]}
          />
          <LightSiteAsk
            id="ask"
            title="Questions."
            items={[
              { question: "Does it open without a script?", answer: "Yes.", open: true },
              { question: "On a phone too?", answer: "Yes, the pieces stack." },
            ]}
          />
          <LightSiteJoin
            title="Hear about it."
            button="Tell me"
            placeholder="name@company.com"
            thanks="Thank you"
            onJoin={(address) => setSaid(address)}
          />
          <LightSiteColor title="One color." />
          <LightSiteFoot name="Example" text="The end." links={links} />
        </LightSite>
      )}
    </div>
  )
}
