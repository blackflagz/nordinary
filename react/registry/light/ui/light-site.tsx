"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLine } from "@/registry/light/hooks/use-line"
import type { LightColor } from "@/registry/light/lib/light-engine"
import { createSite, type SiteHandle } from "@/registry/light/lib/light-site"

type Options = Record<string, unknown>
type Plain<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "color" | "ref" | "children" | "title" | "onChange"
>

/** A headline. As an array it only breaks between its pieces: ["Pay more,", "stand taller."] */
export type LightWords = React.ReactNode | string[]
/** Goes somewhere with href, does something with onSelect. */
export type LightGo = { label: React.ReactNode; href?: string; onSelect?: () => void }
export type LightLink = { label: string; href: string }

function Words({ of }: { of: LightWords }) {
  if (!Array.isArray(of) || !of.every((piece) => typeof piece === "string")) return <>{of}</>
  return of.map((piece, i) => (
    <React.Fragment key={i}>
      {i > 0 && " "}
      <span className="w">{piece}</span>
    </React.Fragment>
  ))
}

/** The button that is a piece of the line. */
function Go({ go, say }: { go: LightGo; say?: string }) {
  const label = <span data-say={say}>{go.label}</span>
  return go.href ? (
    <a className="site-go" href={go.href} onClick={go.onSelect}>
      {label}
    </a>
  ) : (
    <button className="site-go" type="button" onClick={go.onSelect}>
      {label}
    </button>
  )
}

/** Everything that is written on the page, as one text. When it changes, the line is drawn again. */
const written = (part: unknown): string => {
  if (part === null || part === undefined || typeof part === "boolean") return ""
  if (typeof part === "string" || typeof part === "number") return `${part};`
  if (Array.isArray(part)) return `[${part.map(written).join("")}]`
  if (typeof part !== "object") return ""
  if (React.isValidElement(part)) {
    const name = typeof part.type === "string" ? part.type : ""
    return `<${name}${part.key ?? ""} ${written(part.props)}>`
  }
  if ("$$typeof" in part || Object.getPrototypeOf(part) !== Object.prototype) return ""
  return Object.entries(part)
    .map(([name, value]) => `${name}=${written(value)}`)
    .join("")
}

const startSite = (element: HTMLElement, options: Options): SiteHandle => createSite(element, options)

export type LightSiteProps = Omit<Plain<"main">, "children"> & {
  /** A ready-made name or any CSS color. */
  color?: LightColor
  /** Somebody took another color from the color piece. */
  onColorChange?: (color: string) => void
  /** Other names for the ready-made colors, for other languages. */
  names?: Record<string, string>
  /** The pieces, in any order. The line finds its way. */
  children?: React.ReactNode
}

function Page({
  color = "ice",
  onColorChange,
  names,
  className,
  children,
  ...props
}: LightSiteProps) {
  const { ref } = useLine<HTMLElement>(startSite, { color, names, onColor: onColorChange })
  return (
    <main ref={ref} data-slot="light-site" data-wait="" className={cn("site", className)} {...props}>
      {children}
    </main>
  )
}

/** A whole page on one line. Its pieces are its direct children. */
export function LightSite(props: LightSiteProps) {
  return <Page key={written(props.children)} {...props} />
}

export type LightSiteTopProps = Plain<"header"> & {
  /** Your name or your logo. */
  name: React.ReactNode
  links: LightLink[]
  /** What the button says that holds the links on a phone. */
  menu?: string
}
/** The bar above. On a phone its links fold into a menu. */
export function LightSiteTop({ name, links, menu = "Menu", className, ...props }: LightSiteTopProps) {
  return (
    <header className={cn("site-top", className)} {...props}>
      <b>{name}</b>
      {links.map((link) => (
        <a key={link.href + link.label} href={link.href}>
          {link.label}
        </a>
      ))}
      <button type="button">{menu}</button>
    </header>
  )
}

export type LightSiteWordProps = Plain<"section"> & {
  /** One word or two. They become as wide as the page. */
  children: string
}
/** The opening: one or two words that stand on the line. */
export function LightSiteWord({ children, className, ...props }: LightSiteWordProps) {
  return (
    <section className={cn("site-word", className)} {...props}>
      <h1>{children}</h1>
    </section>
  )
}

export type LightSiteSayProps = Plain<"section"> & {
  title: LightWords
  text?: React.ReactNode
  go: LightGo
}
/** What it is, in one sentence, and the button. */
export function LightSiteSay({ title, text, go, className, ...props }: LightSiteSayProps) {
  return (
    <section className={cn("site-say", className)} {...props}>
      <div className="site-words">
        <h2>
          <Words of={title} />
        </h2>
        {text && <p>{text}</p>}
      </div>
      <Go go={go} />
    </section>
  )
}

export type LightSiteNamesProps = Plain<"section"> & { items: LightLink[] }
/** Names that pass on the line. They wait when somebody points at them. Give it an aria-label. */
export function LightSiteNames({ items, className, ...props }: LightSiteNamesProps) {
  return (
    <section className={cn("site-names", className)} {...props}>
      <div>
        <ul>
          {items.map((item) => (
            <li key={item.href + item.label}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export type LightSitePicture = {
  label: React.ReactNode
  note?: React.ReactNode
  src: string
  /** The same picture for a white page. */
  white?: string
  /** What can be seen in it. */
  alt: string
}
export type LightSiteShowProps = Plain<"section"> & {
  title: LightWords
  pictures: LightSitePicture[]
  /** Read aloud before the choices. */
  label?: string
  onShow?: (index: number) => void
}
// a plain picture: the page changes its source when it turns white
const Picture = "img"
/** Pictures of what you made, one at a time. */
export function LightSiteShow({
  title,
  pictures,
  label = "Picture",
  onShow,
  className,
  ...props
}: LightSiteShowProps) {
  const id = React.useId()
  return (
    <section className={cn("site-show", className)} {...props}>
      <div className="site-words">
        <h2>
          <Words of={title} />
        </h2>
        <fieldset className="light-choose" aria-label={label}>
          {pictures.map((picture, i) => (
            <label key={picture.src}>
              <input
                type="radio"
                name={id}
                value={i}
                defaultChecked={i === 0}
                onChange={() => onShow?.(i)}
              />
              <span>{picture.label}</span>
              {picture.note && <small>{picture.note}</small>}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="site-pic">
        {pictures.map((picture, i) => (
          <Picture
            key={picture.src}
            className={i === 0 ? "is-on" : undefined}
            src={picture.src}
            data-white={picture.white}
            alt={picture.alt}
          />
        ))}
      </div>
    </section>
  )
}

export type LightSiteNumbersProps = Plain<"section"> & {
  items: { label: React.ReactNode; value: string | number }[]
}
/** A few numbers that stand on the line. Give it an aria-label. */
export function LightSiteNumbers({ items, className, ...props }: LightSiteNumbersProps) {
  return (
    <section className={cn("site-numbers", className)} {...props}>
      {items.map((item, i) => (
        <div key={i}>
          <span>{item.label}</span>
          <b>{item.value}</b>
        </div>
      ))}
    </section>
  )
}

export type LightSiteStepsProps = Plain<"section"> & {
  title: LightWords
  steps: { title: React.ReactNode; text?: React.ReactNode; code?: string }[]
  onStep?: (index: number) => void
}
/** The line is the stairs. */
export function LightSiteSteps({ title, steps, onStep, className, ...props }: LightSiteStepsProps) {
  return (
    <section className={cn("site-steps", className)} {...props}>
      <h2>
        <Words of={title} />
      </h2>
      <ol>
        {steps.map((step, i) => (
          <li key={i}>
            <button className="site-step" type="button" onClick={() => onStep?.(i)}>
              <strong>{step.title}</strong>
              {step.text && <span>{step.text}</span>}
              {step.code && <code>{step.code}</code>}
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}

export type LightSitePlan = {
  name: string
  /** One price for each period, as written: ["£9", "£7"] */
  prices: string[]
  /** What stands beside the price: "a month" */
  note?: React.ReactNode
}
export type LightSitePlansProps = Plain<"section"> & {
  title: LightWords
  plans: LightSitePlan[]
  /** The words above the prices: ["Month", "Year"]. Leave it out for one price only. */
  periods?: string[]
  /** Which plan is chosen at the start. */
  first?: number
  /** Read aloud before the plans and before the periods. */
  label?: string
  periodLabel?: string
  onPlan?: (index: number) => void
  onPeriod?: (index: number) => void
}
// "£1,200" is 1200 and "19,90 €" is 19.9: only for the height, the words stay as they are
const amount = (price: string) => {
  const digits = price.replace(/[^\d.,]/g, "").replace(/[.,]+$/, "")
  const cents = /[.,](\d{1,2})$/.exec(digits)
  const whole = (cents ? digits.slice(0, cents.index) : digits).replace(/\D/g, "")
  return Number(`${whole || 0}.${cents ? cents[1] : 0}`)
}
/** Each plan stands as high as its price. */
export function LightSitePlans({
  title,
  plans,
  periods,
  first = 0,
  label = "Plan",
  periodLabel = "Pay by",
  onPlan,
  onPeriod,
  className,
  ...props
}: LightSitePlansProps) {
  const id = React.useId()
  return (
    <section className={cn("site-plans", className)} {...props}>
      <div className="site-head">
        <h2>
          <Words of={title} />
        </h2>
        {periods && periods.length > 1 && (
          <div className="light-wave-tabs" aria-label={periodLabel}>
            {periods.map((period, i) => (
              <button
                key={period}
                type="button"
                aria-selected={i === 0 || undefined}
                onClick={() => onPeriod?.(i)}
              >
                {period}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="site-row" role="radiogroup" aria-label={label}>
        {plans.map((plan, i) => (
          <label
            key={plan.name}
            className="site-plan"
            data-price={plan.prices.map(amount).join(" ")}
            data-written={plan.prices.join("|")}
          >
            <input
              type="radio"
              name={id}
              value={i}
              defaultChecked={i === first}
              onChange={() => onPlan?.(i)}
            />
            <strong>{plan.name}</strong>
            <span>
              <span className="site-cost">{plan.prices[0]}</span>
              {plan.note && <i>{plan.note}</i>}
            </span>
          </label>
        ))}
      </div>
    </section>
  )
}

export type LightSiteListsProps = Plain<"section"> & {
  /** One list for each plan, in the same order. */
  lists: React.ReactNode[][]
  first?: number
  /** What the button says. The star becomes the name of the chosen plan: "Take *" */
  say?: string
  /** The name of the plan that is chosen at the start, for readers without a script. */
  plan?: string
  href?: string
  onTake?: () => void
}
/** What is in the chosen plan, and the button that takes it. */
export function LightSiteLists({
  lists,
  first = 0,
  say = "Take *",
  plan = "",
  href,
  onTake,
  className,
  ...props
}: LightSiteListsProps) {
  return (
    <section className={cn("site-lists", className)} {...props}>
      {lists.map((list, i) => (
        <ul key={i} className={i === first ? "is-on" : undefined}>
          {list.map((item, k) => (
            <li key={k}>{item}</li>
          ))}
        </ul>
      ))}
      <Go go={{ label: say.replace("*", plan).trim(), href, onSelect: onTake }} say={say} />
    </section>
  )
}

export type LightSiteQuotesProps = Plain<"section"> & {
  quotes: { words: React.ReactNode; name: string }[]
  /** Read aloud before the names. */
  label?: string
}
/** What people said, as large as a headline, one at a time. */
export function LightSiteQuotes({
  quotes,
  label = "Who said it",
  className,
  ...props
}: LightSiteQuotesProps) {
  return (
    <section className={cn("site-quotes", className)} {...props}>
      <div className="site-said">
        {quotes.map((quote, i) => (
          <blockquote key={quote.name} className={i === 0 ? "is-on" : undefined}>
            {quote.words}
          </blockquote>
        ))}
      </div>
      <div className="light-wave-tabs" aria-label={label}>
        {quotes.map((quote, i) => (
          <button key={quote.name} type="button" aria-selected={i === 0 || undefined}>
            {quote.name}
          </button>
        ))}
      </div>
    </section>
  )
}

export type LightSiteAskProps = Plain<"section"> & {
  title: LightWords
  items: { question: React.ReactNode; answer: React.ReactNode; open?: boolean }[]
}
/** Questions and answers. */
export function LightSiteAsk({ title, items, className, ...props }: LightSiteAskProps) {
  return (
    <section className={cn("site-ask", className)} {...props}>
      <h2>
        <Words of={title} />
      </h2>
      <div className="light-fold">
        {items.map((item, i) => (
          <details key={i} open={item.open}>
            <summary>{item.question}</summary>
            <div>{typeof item.answer === "string" ? <p>{item.answer}</p> : item.answer}</div>
          </details>
        ))}
      </div>
    </section>
  )
}

export type LightSiteJoinProps = Plain<"section"> & {
  title: LightWords
  button: React.ReactNode
  placeholder?: string
  /** What the empty field says afterwards. */
  thanks?: string
  /** Where the form goes by itself. Or use onJoin. */
  action?: string
  /** You send the address. The page stays where it is. */
  onJoin?: (address: string) => void
  /** The name of the field in the form. */
  name?: string
}
/** One field. Its button wakes when the address is complete. */
export function LightSiteJoin({
  title,
  button,
  placeholder,
  thanks,
  action,
  onJoin,
  name = "email",
  className,
  ...props
}: LightSiteJoinProps) {
  const id = React.useId()
  return (
    <section className={cn("site-join", className)} {...props}>
      <form
        noValidate
        method={action ? "post" : undefined}
        action={action}
        data-thanks={thanks}
        onSubmit={(event) => {
          if (!onJoin) return
          event.preventDefault()
          onJoin(String(new FormData(event.currentTarget).get(name) ?? ""))
        }}
      >
        <label htmlFor={id}>
          <Words of={title} />
        </label>
        <input
          id={id}
          name={name}
          type="email"
          placeholder={placeholder}
          autoComplete="email"
          required
        />
        <button className="site-go" type="submit">
          <span>{button}</span>
        </button>
      </form>
    </section>
  )
}

export type LightSiteColorProps = Plain<"section"> & {
  title: LightWords
  /** Read aloud before the colors. */
  label?: string
}
/** The colors, on the last step of the line. A click colors the whole page. */
export function LightSiteColor({
  title,
  label = "Color",
  className,
  ...props
}: LightSiteColorProps) {
  return (
    <section className={cn("site-color", className)} {...props}>
      <div className="site-head">
        <h2>
          <Words of={title} />
        </h2>
        <span data-name="" aria-live="polite" />
      </div>
      <div className="light-wave-colors" aria-label={label} />
    </section>
  )
}

export type LightSiteFootProps = Plain<"footer"> & {
  name: React.ReactNode
  text?: React.ReactNode
  links?: LightLink[]
  /** Read aloud before the links. */
  label?: string
}
/** The end of the page. */
export function LightSiteFoot({
  name,
  text,
  links,
  label = "Pages",
  className,
  ...props
}: LightSiteFootProps) {
  return (
    <footer className={cn("site-foot", className)} {...props}>
      <div>
        <b>{name}</b>
        {text}
      </div>
      {links && (
        <nav aria-label={label}>
          {links.map((link) => (
            <a key={link.href + link.label} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </footer>
  )
}
