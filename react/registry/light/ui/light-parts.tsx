"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLine } from "@/registry/light/hooks/use-line"
import type { LightColor } from "@/registry/light/lib/light-engine"
import type { LineHandle } from "@/registry/light/lib/light-lines"
import { createPart, type LightIconName, type PartHandle } from "@/registry/light/lib/light-parts"

export { lightToast } from "@/registry/light/lib/light-parts"
export type { LightIconName, LightToastOptions } from "@/registry/light/lib/light-parts"

type Options = Record<string, unknown>
type Plain<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "color" | "ref" | "children" | "onChange"
>
type Colored = {
  /** A ready-made name or any CSS color. */
  color?: LightColor
}

const startIcon = (element: HTMLElement, options: Options) => createPart("icon", element, options)
const startIcons = (element: HTMLElement, options: Options) =>
  createPart("iconrow", element, options)
const startSelect = (element: HTMLElement, options: Options) =>
  createPart("select", element, options)
const startDialog = (element: HTMLElement, options: Options) =>
  createPart("dialog", element, options)
const startInput = (element: HTMLElement, options: Options) => {
  const field = createPart("input", element, options)
  return options.error ? field.set({ error: options.error }) : field
}

export type LightIconProps = Plain<"span"> &
  Colored & {
    name: LightIconName
    /** Made of light. Without it a bare line. */
    on?: boolean
    /** How thick the line is, on a square of 24. */
    line?: number
  }

/** One icon. In a button or a link it lights up softly when somebody points at it. */
export function LightIcon({
  name,
  on = false,
  line,
  color = "ice",
  className,
  ...props
}: LightIconProps) {
  const { ref } = useLine<HTMLSpanElement>(startIcon, { name, on, line, color }, String(line))
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="light-icon"
      className={cn("light-glyph", className)}
      {...props}
    />
  )
}

export type LightIconsItem = {
  name: LightIconName
  /** Read aloud. */
  label: string
}
export type LightIconsProps = Plain<"div"> &
  Colored & {
    "aria-label": string
    items: LightIconsItem[]
    /** Which one is on. The first one is 0. */
    active?: number
    defaultActive?: number
    onActiveChange?: (index: number) => void
  }

/** A row of icons, bare lines without a box. One is on, the others wait. */
export function LightIcons({
  items,
  active,
  defaultActive = 0,
  onActiveChange,
  color = "ice",
  className,
  ...props
}: LightIconsProps) {
  const [own, setOwn] = React.useState(defaultActive)
  const now = active ?? own
  const latest = React.useRef(now)
  React.useEffect(() => {
    latest.current = now
  })
  const { ref, handle } = useLine<HTMLDivElement>(
    startIcons,
    {
      color,
      active: now,
      onChange: (next: number) => {
        setOwn(next)
        onActiveChange?.(next)
        // the page may have said no
        requestAnimationFrame(() => handle.current?.set({ active: latest.current }))
      },
    },
    items.map((item) => item.name).join()
  )
  return (
    <div
      ref={ref}
      role="radiogroup"
      data-slot="light-icons"
      className={cn("light-icons", className)}
      {...props}
    >
      {items.map((item, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={i === now}
          aria-label={item.label}
          data-icon={item.name}
        />
      ))}
    </div>
  )
}

export type LightInputProps = Omit<Plain<"input">, "size"> &
  Colored & {
    label: React.ReactNode
    /** What is wrong, from outside. It stands under the line. */
    error?: string
    /** Asked when somebody leaves the field: what is wrong, or nothing. */
    check?: (value: string) => string
    onValueChange?: (value: string) => void
  }

/** A field without a box: one line, and the light starts where you click. */
export function LightInput({
  label,
  error = "",
  check,
  onValueChange,
  color = "ice",
  className,
  ...props
}: LightInputProps) {
  const { ref } = useLine<HTMLLabelElement>(startInput, { color, error, check })
  return (
    <label ref={ref} data-slot="light-input" className={cn("light-input", className)}>
      <span>{label}</span>
      <input onChange={(event) => onValueChange?.(event.target.value)} {...props} />
    </label>
  )
}

export type LightSelectOption = {
  value: string
  label: string
  /** Small words on the other side. */
  note?: string
  disabled?: boolean
}
export type LightSelectProps = Omit<Plain<"select">, "value" | "defaultValue" | "multiple"> &
  Colored & {
    label: React.ReactNode
    options: LightSelectOption[]
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
  }

/** One of a few, in a form. Its list hangs from the line. */
export function LightSelect({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  color = "ice",
  className,
  ...props
}: LightSelectProps) {
  const { ref, handle } = useLine<HTMLLabelElement>(
    startSelect,
    { color, value },
    options.map((option) => option.value + option.label).join("|")
  )
  return (
    <label ref={ref} data-slot="light-select" className={cn("light-select", className)}>
      <span>{label}</span>
      <select
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={(event) => {
          const select = event.currentTarget
          onValueChange?.(select.value)
          // the page may have said no
          requestAnimationFrame(() => handle.current?.set({ value: select.value }))
        }}
        {...props}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            data-note={option.note}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export type LightDialogAction = {
  label: React.ReactNode
  /** What onClose is told when this button was the one. */
  value?: string
  /** The one that carries the light. */
  main?: boolean
  /** The keyboard starts here. Give it to the safe one. */
  autoFocus?: boolean
  onSelect?: () => void
}
export type LightDialogProps = Omit<Plain<"dialog">, "title" | "onClose" | "open"> &
  Colored & {
    open: boolean
    title: React.ReactNode
    /** The lower edge of the window becomes these buttons. */
    actions: LightDialogAction[]
    /** It is shut: by the value of a button, or by "" (Escape, a click beside it). Set open back here. */
    onClose: (by: string) => void
    children?: React.ReactNode
  }

// React keeps autoFocus to itself, but a window asks the page for it
const first = (button: HTMLButtonElement | null) => button?.setAttribute("autofocus", "")

/** It asks one thing, and everything else waits. */
export function LightDialog({
  open,
  title,
  actions,
  onClose,
  color = "ice",
  className,
  children,
  ...props
}: LightDialogProps) {
  const name = React.useId()
  const { ref, handle } = useLine<HTMLDialogElement>(startDialog, {
    color,
    onClose: (by?: string) => onClose(by ?? ""),
  })
  useOpen(handle, open)
  return (
    <dialog
      ref={ref}
      aria-labelledby={name}
      data-slot="light-dialog"
      className={cn("light-dialog", className)}
      {...props}
    >
      <h2 id={name}>{title}</h2>
      {typeof children === "string" ? <p>{children}</p> : children}
      <div className="light-edge">
        {actions.map((action, i) => (
          <button
            key={action.value ?? i}
            ref={action.autoFocus ? first : undefined}
            type="button"
            data-main={action.main ? "" : undefined}
            data-close={action.value ?? ""}
            onClick={action.onSelect}
          >
            {action.label}
          </button>
        ))}
      </div>
    </dialog>
  )
}

/** Opens or shuts it when the page says so. */
function useOpen(handle: React.RefObject<LineHandle | null>, open: boolean) {
  React.useEffect(() => {
    const dialog = handle.current as PartHandle | null
    if (!dialog || dialog.isOpen === open) return
    if (open) dialog.open?.()
    else dialog.close?.()
  }, [open, handle])
}
