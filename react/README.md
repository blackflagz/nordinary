# Nordinary for React and shadcn

Nordinary's parts as React components for apps that use shadcn. Soft dotted light for buttons, boxes, backgrounds, loading and bars, plus the wave controls, fields, tables, charts and website sections below. No dependencies, and it works on black pages and white ones.

## Install

In any app that uses shadcn:

```
npx shadcn@latest add https://raw.githubusercontent.com/blackflagz/nordinary/main/r/light.json            every piece
npx shadcn@latest add https://raw.githubusercontent.com/blackflagz/nordinary/main/r/light-button.json     one piece
```

This adds the components to `components/ui`, one hook to `hooks`, the engine to `lib`, and a few styles to `globals.css`.

The files in `registry/` and `r/` are generated from `src/`. Please send changes there.

## Fonts

`light.json` brings the fonts along. To add only the fonts, use `light-fonts.json`. They're Moulay Abdelkader Sbaï (MAS), one family for text and one for headlines, in a single 66 KB file. The code is MIT. The fonts are free too, commercial work included, and the font terms are written at the top of that file. Load it once in your layout, before `globals.css`:

```tsx
import "@/lib/light-fonts.css"
```

Your page text is then MAS Text, and titles and amounts use MAS Text bold. The headline font is for the one big word on a page: `font-[family-name:var(--light-head)]`, or `var(--light-head-small)` from 21 to 40 px. LightList picks the headline font for its big number on its own. If you install a single component, your app keeps the font it already has.

## Use

```tsx
<LightButton color="ice">Get started</LightButton>
<LightButton size="small">Export</LightButton>
<LightButton size="small" quiet>Delete</LightButton>

<LightAura color="#a277ff" lit={thinking}><textarea /></LightAura>

<LightBackground color="cobalt" className="min-h-screen">...</LightBackground>

<LightLoading value={progress} onClick={download} className="h-56 p-7">
  {({ percent, done }) => <span data-ink>{done ? "Download" : `${percent}%`}</span>}
</LightLoading>

<LightBars data={[{ label: "Jan", value: 6 }, { label: "Feb", value: 9.3 }]} max={24} active={i} onActiveChange={setI} />

<LightRow active={i === 2} className="flex h-14 items-center px-5">Mar</LightRow>
```

LightList is a list that runs off above and below its open row. Scroll it and the row in the middle opens:

```tsx
<LightList
  aria-label="Sales by country"
  items={[{ label: "France", value: 178044, note: "365 orders", series: [/* 12 months */] }, ...]}
  points={["December 2010", ...]}
  ticks={["D", ...]}
  format={(n) => "£" + Math.round(n).toLocaleString("en-GB")}
  onActiveChange={(i) => ...}
  className="h-[45rem]"
/>
```

The wave components are controls drawn as one flat wave. They work on black and white pages and show the exact color you give them:

```tsx
<WaveTabs aria-label="Pages" items={["Overview", { label: "Activity", panel: "activity" }]} active={tab} onActiveChange={setTab} />
<WaveTabs choice aria-label="Range" items={["Day", "Week", "Month"]} defaultActive={1} />
<WaveTabs aria-label="Export" items={[{ label: "File", icon: <File /> }, { label: "Time", icon: <Clock /> }]} />   any line icon, Lucide too
<WaveActions aria-label="This export" items={[{ label: "Export", onClick: save }, { label: "Delete", onClick: ask }]} />   main one first
<WaveEdge aria-label="Delete this export" color="neon" items={[{ label: "Delete", main: true, onClick: remove }, { label: "Keep it", autoFocus: true, onClick: close }]} />   last thing in a box or a dialog: its bottom edge becomes the buttons. give the box pb-0, px-[46px], overflow-visible
<WaveArrow aria-label="Next" onClick={next} />            back, lit, className="w-[104px]" for a long one
<WavePair onBack={back} onNext={next} backDisabled={step === 1} />
<WaveToggle checked={on} onCheckedChange={setOn}>Sound</WaveToggle>
<WaveSlider label="Volume" sound value={volume} onValueChange={setVolume} />
<WaveColors aria-label="Color" value={color} onValueChange={setColor} />
```
All of them take `color`, `fill` ("flow", "tide", "solid") and `open` (`false` keeps the light inside).

Icons, the text input, the select, the dialog and the toast come from `light-parts`:

```tsx
<LightIcons aria-label="Tools" items={[{ name: "search", label: "Search" }]} active={i} onActiveChange={setI} />   bare lines, one is on
<LightIcon name="bell" on={unread} />                     one icon, in any button or link
<LightInput label="Email" check={(v) => (v.includes("@") ? "" : "There is no @ in it.")} onValueChange={setMail} />
<LightSelect label="Format" options={[{ value: "xlsx", label: "Excel", note: "for Office" }]} value={format} onValueChange={setFormat} />
<LightDialog open={asked} title="Delete this file?" actions={[{ label: "Delete", value: "yes", main: true }, { label: "Keep it", autoFocus: true }]} onClose={(by) => ...}>Your orders stay.</LightDialog>
lightToast("Your file is on its way", { action: "Cancel", onAction: stop })   a function, call it after a click
```

The everyday components drawn as a single line come from `light-lines` and `light-chart`:

```tsx
<LightHints />                                            once on the page. then data-hint="A few words" on anything
<LightCheck checked={on} onCheckedChange={setOn}>Send a copy</LightCheck>            some = only a part is chosen
<LightMenu items={[{ label: "Copy", onSelect: copy }, { label: "Delete", color: "neon", onSelect: ask }]}>This file</LightMenu>
<LightMenu aria-label="Country" value={country} onValueChange={setCountry} items={[{ label: "Spain", value: "es" }]} />
<LightSearch aria-label="Find" placeholder="Find an order" find={(words) => [{ name: "Orders", items: [{ label, note, onSelect }] }]} />
<LightPages aria-label="Pages" count={12} page={page} onPageChange={setPage} />      the first page is 0
<LightTable aria-label="Orders" columns={columns} rows={rows} rowKey={(row) => row.id} defaultSort={{ key: "pounds", dir: -1 }} />
<LightChart aria-label="Sales by day" values={numbers} start="2026-01-01" range={range} onRangeChange={setRange} />
```
LightTable renders a real `<table>` on the server. `ticks`, `picked`, `amount`, `loading`, `empty` and `onEdge` handle the rest. With `sort`, your page does the sorting. With `defaultSort`, the table sorts itself. LightChart lives in its own file, so a page without a chart never loads it.

The five components that open up room inside the line come from `light-rooms`:

```tsx
<LightChoose aria-label="File" value={what} onValueChange={setWhat} options={[{ value: "year", label: "The whole year", note: "52 weeks" }]} />
<LightFold one items={[{ title: "Where from?", content: <p>From a public list.</p>, open: true }]} />
<LightPanel label="Filter" note={country} actions={[{ label: "Show", value: "show", main: true }]} onClose={(by) => by === "show" && load()}>...</LightPanel>
<LightPick label="Country" placeholder="Type a name" items={countries} value={country} onValueChange={setCountry} />
<LightTable id="orders" picked={picked} onPickedChange={setPicked} ... />
<LightSide aria-label="Order" table="orders" onClosed={() => setPicked(null)} actions={[{ label: "Export", main: true, onSelect: save }]}>...</LightSide>
<LightSide aria-label="About" button="about">...</LightSide>          opened by the button with this id
```
LightSide opens on its own when someone clicks a table row. Fill it from `picked`. If something bigger than the table has to make room for it, put that element's id in `beside`. You can open and close LightPanel and LightSide from outside with `open`, then set it back in `onClose`. Anything inside them with `data-close` closes them.

The 14 website sections, all on one line, come from `light-site`:

```tsx
<LightSite color={color} onColorChange={setColor}>        the pieces inside can stand in any order, leave out what you do not need
  <LightSiteTop name="Example" links={links} />
  <LightSiteWord>daylight</LightSiteWord>                  one word or two, as wide as the page
  <LightSiteSay title={["A page on", "one line."]} text="..." go={{ label: "Begin", href: "#prices" }} />
  <LightSiteNames aria-label="Pieces" items={links} />
  <LightSiteShow title="Show it." pictures={[{ label, note, src, white, alt }]} />        white = the same picture for a white page
  <LightSiteNumbers aria-label="Numbers" items={[{ label: "Pieces", value: 14 }]} />
  <LightSiteSteps title="Two steps." steps={[{ title, text, code }]} />
  <LightSitePlans title="Pay more." periods={["Month", "Year"]} plans={[{ name: "Small", prices: ["9 €", "7 €"], note: "a month" }]} />
  <LightSiteLists plan="Medium" lists={[["One website"], ["Five websites"]]} onTake={take} />
  <LightSiteQuotes quotes={[{ name, words }]} />
  <LightSiteAsk title="Questions." items={[{ question, answer }]} />
  <LightSiteJoin title="Hear about it." button="Tell me" placeholder="name@company.com" onJoin={send} />
  <LightSiteColor title="One color." />
  <LightSiteFoot name="Example" text="The end." links={links} />
</LightSite>
```
The chosen plan is one long wave, and it gets taller the more the plan costs. Only LightSiteWord uses the big headline font. A headline written as an array breaks only between its items. There's a whole page to copy in `example/site.tsx`.

To put the light on any other element, like a link:

```tsx
const ref = useLight<HTMLAnchorElement>("button", { color: "neon" })
<a ref={ref} href="/start" className="light light-button rounded-xl px-7 py-3">Start</a>
```

## Settings

- `color`, `rest`: silver, ice, cobalt, argon, hydrogen, neon, sodium, barium, mercury, or any CSS color. `rest` is the color before hover.
- `motion`: still, breathe, ripple, flow, sheen, follow. `speed`: 1 is calm. `dot`: 2.8 to 8 pixels.
- `lit`: keeps the light on without hover.
- `value={null}` on LightLoading: a waiting light for when nobody knows how long it'll take.
- `data-ink` on any text makes it turn dark where the light passes under it.

## LightList

`items` can hold ten rows or ten thousand at the same cost. `active` or `defaultActive` sets the open row. `series` is drawn as light on both sides of the open row, and `points` and `ticks` are the long and short labels for its numbers. `loop` wraps the list around, so there's no first or last row. It turns on by itself at 15 rows or more. `wheel={false}` leaves the mouse wheel to the page. Any height works, and 420 px or more looks best.

LightList has its own file, so a page with only a button never loads it.

It never traps the scroll. If the page is already scrolling, it keeps scrolling. A long scroll carries on down the page, and on a phone you can still scroll the page from the top and bottom of the list.

With the keyboard, use up, down, Page Up, Page Down, Home and End to move through rows, left and right to move through the numbers of a series, or type the start of a name to jump to it.

## Accessibility, fallbacks and themes

- If a visitor has reduced motion turned on, the light stays still.
- Without WebGL, every component has a simpler version.
- LightRow is for lists built from `div`s. Don't put it on a `<tr>`.
- Everything works on black pages, white pages, and a white section inside a black page. A color looks the same on both, except silver, which turns graphite on white. If the page switches between black and white, the components notice by themselves.
