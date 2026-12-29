"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLine } from "@/registry/light/hooks/use-line"
import type { LightColor } from "@/registry/light/lib/light-engine"
import type { LineHandle } from "@/registry/light/lib/light-lines"
import { createRoom, type RoomHandle } from "@/registry/light/lib/light-rooms"

type Options = Record<string, unknown>
type Plain<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "color" | "ref" | "children" | "onChange"
>
type Colored = {
  /** A ready-made name or any CSS color. */
  color?: LightColor
}

const startChoose = (element: HTMLElement, options: Options) =>
  createRoom("choose", element, options)
const startFold = (element: HTMLElement, options: Options) => createRoom("fold", element, options)
const startPick = (element: HTMLElement, options: Options) => createRoom("pick", element, options)
const startPanel = (element: HTMLElement, options: Options) =>
  createRoom("panel", element, { ...options, panel: element.nextElementSibling })

const byId = (id: unknown) => (typeof id === "string" ? document.getElementById(id) : null)
const startSide = (element: HTMLElement, options: Options): RoomHandle => {
  const table = byId(options.table)
  const button = byId(options.button)
  const side = createRoom("side", element, {
    color: options.color,
    width: options.width,
    words: options.words,
    beside: byId(options.beside) ?? undefined,
    table: table && { el: table, set: options.onClosed },
    onClose: options.onClose,
  })
  const from = () =>
    button ?? table?.querySelector<HTMLElement>("tbody tr[aria-selected=true]") ?? null
  const turn = () => (side.isOpen ? side.close() : side.open(button))
  button?.addEventListener("click", turn)
  button?.setAttribute("aria-expanded", "false")
  return {
    set({ color }) {
      if (color !== undefined) side.set({ color })
      return this
    },
    open: () => side.open(from()),
    close: () => side.close(),
    get isOpen() {
      return side.isOpen
    },
    destroy() {
      button?.removeEventListener("click", turn)
      button?.removeAttribute("aria-expanded")
      side.destroy()
    },
  }
}

/** Opens or shuts it when the page says so. Without open it does that by itself. */
function useOpen(handle: React.RefObject<LineHandle | null>, open: boolean | undefined) {
  React.useEffect(() => {
    const room = handle.current as RoomHandle | null
    if (open === undefined || !room || room.isOpen === open) return
    if (open) room.open()
    else room.close()
  }, [open, handle])
}

function Shape({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
const DOWN = "M5.8 9l6.2 6.2L18.2 9"

export type LightAction = {
  label: React.ReactNode
  /** What onClose is told when this button was the one. */
  value?: string
  /** The one that carries the light. */
  main?: boolean
  /** False: a click does not shut it. */
  close?: boolean
  onSelect?: () => void
}
function Actions({ actions }: { actions: LightAction[] }) {
  return (
    <div className="light-edge">
      {actions.map((action, i) => (
        <button
          key={action.value ?? i}
          type="button"
          data-main={action.main ? "" : undefined}
          data-close={action.close === false ? undefined : (action.value ?? "")}
          onClick={action.onSelect}
        >
          {action.label}
        </button>
      ))}
    </div>
  )
}

export type LightChoice = {
  value: string
  label: React.ReactNode
  /** A few words under it. */
  note?: React.ReactNode
  disabled?: boolean
}
export type LightChooseProps = Omit<Plain<"fieldset">, "value" | "defaultValue"> &
  Colored & {
    options: LightChoice[]
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** For a form. */
    name?: string
    /** The words above it. Without them give an aria-label. */
    legend?: React.ReactNode
  }

/** One of a few, in a column. The light lies on the rail beside the chosen one. */
export function LightChoose({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  legend,
  color = "ice",
  className,
  ...props
}: LightChooseProps) {
  const id = React.useId()
  const [own, setOwn] = React.useState(defaultValue)
  const chosen = value ?? own
  const latest = React.useRef(chosen)
  React.useEffect(() => {
    latest.current = chosen
  })
  const { ref, handle } = useLine<HTMLFieldSetElement>(startChoose, { color, value: chosen })
  return (
    <fieldset
      ref={ref}
      data-slot="light-choose"
      className={cn("light-choose", className)}
      {...props}
    >
      {legend && <legend>{legend}</legend>}
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name ?? id}
            value={option.value}
            checked={option.value === chosen}
            disabled={option.disabled}
            onChange={() => {
              setOwn(option.value)
              onValueChange?.(option.value)
              // the page may have said no
              requestAnimationFrame(() => handle.current?.set({ value: latest.current }))
            }}
          />
          <span>{option.label}</span>
          {option.note && <small>{option.note}</small>}
        </label>
      ))}
    </fieldset>
  )
}

export type LightFoldItem = {
  title: React.ReactNode
  /** Paragraphs or anything else. */
  content: React.ReactNode
  /** Open from the start. */
  open?: boolean
}
export type LightFoldProps = Plain<"div"> &
  Colored & {
    items: LightFoldItem[]
    /** Only one is open at a time. */
    one?: boolean
    onOpenChange?: (index: number, open: boolean) => void
  }

/** The line under a question steps down and lets the answer out. Real details and summary: it opens before any script runs. */
export function LightFold({
  items,
  one = false,
  onOpenChange,
  color = "ice",
  className,
  ...props
}: LightFoldProps) {
  const { ref } = useLine<HTMLDivElement>(
    startFold,
    { color, one, onChange: onOpenChange },
    String(items.length)
  )
  return (
    <div ref={ref} data-slot="light-fold" className={cn("light-fold", className)} {...props}>
      {items.map((item, i) => (
        <details key={i} open={item.open}>
          <summary data-open={item.open ? "" : undefined}>
            <span>{item.title}</span>
            <Shape d={DOWN} />
          </summary>
          <div className="light-fold-in">{item.content}</div>
        </details>
      ))}
    </div>
  )
}

export type LightPanelProps = Plain<"button"> &
  Colored & {
    /** What stands on the button. */
    label: React.ReactNode
    /** What is chosen now, at the other end of the button. */
    note?: React.ReactNode
    /** Its last line becomes these buttons. Leave them out for a panel without buttons. */
    actions?: LightAction[]
    /** Opens or shuts it from outside. Set it back in onClose. */
    open?: boolean
    onOpen?: () => void
    /** It was shut: by the value of a button, or by "" (Escape, a click outside). */
    onClose?: (by: string) => void
    /** What stands in the panel. Anything in it with data-close shuts it. */
    children?: React.ReactNode
    panelClassName?: string
  }

/** A small panel that hangs from the line under its button. */
export function LightPanel({
  label,
  note,
  actions,
  open,
  onOpen,
  onClose,
  children,
  panelClassName,
  color = "ice",
  className,
  ...props
}: LightPanelProps) {
  const { ref, handle } = useLine<HTMLButtonElement>(
    startPanel,
    { color, onOpen, onClose },
    String(!!actions?.length)
  )
  useOpen(handle, open)
  return (
    <>
      <button
        ref={ref}
        type="button"
        data-slot="light-panel-button"
        data-alone=""
        className={cn("light-opener", className)}
        {...props}
      >
        <span>{label}</span>
        {note != null && <b>{note}</b>}
        <Shape d={DOWN} />
      </button>
      <div data-slot="light-panel" hidden className={cn("light-panel", panelClassName)}>
        {children}
        {!!actions?.length && <Actions actions={actions} />}
      </div>
    </>
  )
}

export type LightPickItem = { value?: string; label: string; note?: string }
export type LightPickProps = Omit<Plain<"input">, "type" | "size" | "value" | "defaultValue"> &
  Colored & {
    /** The word at the front of the line. */
    label: React.ReactNode
    /** Names, or things with a label, a value and a note. */
    items: (string | LightPickItem)[]
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** How many are seen at once. */
    most?: number
    /** Its own words, for other languages. */
    words?: { none?: (words: string) => string; more?: (count: number) => string }
  }

/** Type two letters, take one of many. For a few things use LightMenu or LightChoose. */
export function LightPick({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  name,
  most,
  words,
  color = "ice",
  className,
  ...props
}: LightPickProps) {
  const [own, setOwn] = React.useState(defaultValue)
  const chosen = value ?? own
  const latest = React.useRef(chosen)
  React.useEffect(() => {
    latest.current = chosen
  })
  const [first] = React.useState(() => {
    for (const item of items) {
      if (typeof item === "string") {
        if (item === chosen) return item
      } else if ((item.value ?? item.label) === chosen) return item.label
    }
    return ""
  })
  const { ref, handle } = useLine<HTMLLabelElement>(
    startPick,
    {
      color,
      items,
      value: chosen,
      name,
      most,
      words,
      onChange: (next: string) => {
        setOwn(next)
        onValueChange?.(next)
        // the page may have said no
        requestAnimationFrame(() => handle.current?.set({ value: latest.current }))
      },
    },
    [name, most].join()
  )
  return (
    <label ref={ref} data-slot="light-pick" className={cn("light-pick", className)}>
      <span>{label}</span>
      <input defaultValue={first} {...props} />
    </label>
  )
}

export type LightSideProps = Plain<"aside"> &
  Colored & {
    "aria-label": string
    /** The id of a LightTable. A click on a row opens the panel, its two lines part and become the panel. */
    table?: string
    /** Or the id of a button. The line under the button turns down and becomes the panel. */
    button?: string
    /** The id of what makes room for the panel. Without it: the table. */
    beside?: string
    /** At least this wide. */
    width?: number
    /** Its last line becomes these buttons. */
    actions?: LightAction[]
    /** Opens or shuts it from outside. Set it back in onClose. */
    open?: boolean
    /** It begins to shut. */
    onClose?: () => void
    /** It is back in its row. Let the row go here: setPicked(null). */
    onClosed?: () => void
    words?: { close?: string }
    children?: React.ReactNode
  }

/** Look into one row and stay in the list. On a phone it takes the whole width. */
export function LightSide({
  table,
  button,
  beside,
  width,
  actions,
  open,
  onClose,
  onClosed,
  words,
  color = "ice",
  className,
  children,
  ...props
}: LightSideProps) {
  const { ref, handle } = useLine<HTMLElement>(
    startSide,
    { color, table, button, beside, width, words, onClose, onClosed },
    [table, button, beside, width, words?.close, !!actions?.length].join()
  )
  useOpen(handle, open)
  return (
    <aside ref={ref} data-slot="light-side" hidden className={cn("light-side", className)} {...props}>
      <div className="light-side-in">{children}</div>
      {!!actions?.length && (
        <Actions actions={actions.map((action) => ({ close: false, ...action }))} />
      )}
    </aside>
  )
}
