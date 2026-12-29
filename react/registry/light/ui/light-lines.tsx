"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLine } from "@/registry/light/hooks/use-line"
import type { LightColor } from "@/registry/light/lib/light-engine"
import { createLine, lightPageList } from "@/registry/light/lib/light-lines"

type Options = Record<string, unknown>
type Plain<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "color" | "ref" | "children" | "onChange"
>
type Colored = {
  /** A ready-made name or any CSS color. */
  color?: LightColor
}

const startCheck = (element: HTMLElement, options: Options) =>
  createLine("check", element, options)
const startMenu = (element: HTMLElement, options: Options) => createLine("menu", element, options)
const startSearch = (element: HTMLElement, options: Options) =>
  createLine("search", element, options)
const startPages = (element: HTMLElement, options: Options) => createLine("pages", element, options)
const startTable = (element: HTMLElement, options: Options) => {
  const table = createLine("table", element, options)
  return options.loading ? table.set({ loading: options.loading }) : table
}

function Shape({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export type LightCheckProps = Omit<Plain<"input">, "type" | "size"> &
  Colored & {
    children?: React.ReactNode
    /** Only a part of the things under it is chosen. */
    some?: boolean
    onCheckedChange?: (checked: boolean) => void
  }

/** A tick box that stands on its line. */
export function LightCheck({
  children,
  some = false,
  checked,
  onCheckedChange,
  color = "ice",
  className,
  ...props
}: LightCheckProps) {
  const { ref, handle } = useLine<HTMLLabelElement>(startCheck, { color, some, checked })
  return (
    <label ref={ref} data-slot="light-check" className={cn("light-check", className)}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          onCheckedChange?.(event.target.checked)
          // the page may have said no
          requestAnimationFrame(() => handle.current?.set({}))
        }}
        {...props}
      />
      <span>{children}</span>
    </label>
  )
}

export type LightMenuItem = {
  label: string
  /** Small words on the other side. */
  note?: string
  disabled?: boolean
  /** Its own light, for example "neon" for delete. */
  color?: LightColor
  /** For a menu that is a choice. */
  value?: string
  onSelect?: () => void
}
export type LightMenuProps = Omit<Plain<"button">, "value" | "defaultValue"> &
  Colored & {
    items: LightMenuItem[]
    /** With a value the menu is a choice, without one it is a list of things to do. */
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    width?: number
    /** What stands on the button. Without it: the chosen word. */
    children?: React.ReactNode
  }

/** Hangs from the line under its button. */
export function LightMenu({
  items,
  value,
  defaultValue,
  onValueChange,
  width,
  color = "ice",
  children,
  className,
  ...props
}: LightMenuProps) {
  const [own, setOwn] = React.useState(defaultValue)
  const choice = value !== undefined || defaultValue !== undefined
  const chosen = value ?? own
  const { ref } = useLine<HTMLButtonElement>(
    startMenu,
    {
      color,
      width,
      arrow: false,
      ...(choice && { value: chosen }),
      items: () =>
        items.map(({ onSelect, disabled, ...item }) => ({ ...item, off: disabled, do: onSelect })),
      onChange: (next: string) => {
        if (!choice) return
        setOwn(next)
        onValueChange?.(next)
      },
    },
    String(choice)
  )
  return (
    <button
      ref={ref}
      type="button"
      data-slot="light-menu"
      data-alone=""
      className={cn("light-opener", className)}
      {...props}
    >
      <span>{children ?? items.find((item) => item.value === chosen)?.label}</span>
      <Shape d="M5.8 9l6.2 6.2L18.2 9" />
    </button>
  )
}

/** Put it on the page once. Every element with data-hint="A few words" then has a small hint, and every text with data-cut shows its whole self when it does not fit. */
export function LightHints({ color = "ice" }: Colored) {
  React.useEffect(() => {
    const hints = createLine("hints", document, { color })
    return () => hints.destroy()
  }, [color])
  return null
}

export type LightSearchItem = { label: string; note?: string; onSelect?: () => void }
export type LightSearchGroup = { name: string; items: LightSearchItem[] }
export type LightSearchProps = Omit<Plain<"input">, "type" | "size" | "value"> &
  Colored & {
    "aria-label": string
    /** What is found for these words, in groups. It is asked again with every letter. */
    find: (words: string) => LightSearchGroup[]
    onPick?: (item: LightSearchItem) => void
    /** The letter that opens it together with Ctrl or Command. null = none. */
    shortcut?: string | null
    /** Its own words, for other languages. */
    words?: { none?: (words: string) => string; move?: string; open?: string; close?: string }
  }

/** A line you write on. What is found hangs from it. */
export function LightSearch({
  find,
  onPick,
  shortcut = "k",
  words,
  color = "ice",
  className,
  ...props
}: LightSearchProps) {
  const { ref } = useLine<HTMLLabelElement>(
    startSearch,
    {
      color,
      words,
      key: shortcut,
      find: (typed: string) =>
        find(typed).map((group) => ({
          name: group.name,
          items: group.items.map((item) => ({
            label: item.label,
            note: item.note,
            do: item.onSelect,
            item,
          })),
        })),
      onPick: (found: { item: LightSearchItem }) => onPick?.(found.item),
    },
    String(shortcut)
  )
  return (
    <label ref={ref} data-slot="light-search" className={cn("light-search", className)}>
      <Shape d="M8.4 16.7a6.6 6.6 0 1 1 6.6-1.6l5.4 5.3" />
      <input {...props} />
    </label>
  )
}

export type LightPagesProps = Plain<"nav"> &
  Colored & {
    "aria-label": string
    /** How many pages there are. */
    count: number
    /** The page you are on. The first one is 0. */
    page?: number
    defaultPage?: number
    onPageChange?: (page: number) => void
    words?: { before?: string; after?: string; page?: (number: number) => string }
  }

/** The floor rises under the page you are on. */
export function LightPages({
  count,
  page,
  defaultPage = 0,
  onPageChange,
  words,
  color = "ice",
  className,
  ...props
}: LightPagesProps) {
  const [own, setOwn] = React.useState(defaultPage)
  const now = Math.min(Math.max(page ?? own, 0), Math.max(count - 1, 0))
  const { ref } = useLine<HTMLElement>(startPages, { color })
  const moved = React.useRef(false)
  const say = {
    before: "Page before",
    after: "Page after",
    page: (n: number) => `Page ${n}`,
    ...words,
  }

  // A button that was just switched off or taken away hands the keyboard to the page you are on.
  React.useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const here = document.activeElement
    if (here === document.body || (here as HTMLButtonElement | null)?.disabled)
      ref.current?.querySelector<HTMLElement>("[aria-current]")?.focus()
  }, [now, ref])

  const go = (next: number) => {
    moved.current = true
    setOwn(next)
    onPageChange?.(next)
  }
  return (
    <nav ref={ref} data-slot="light-pages" className={cn("light-pages", className)} {...props}>
      <button
        type="button"
        aria-label={say.before}
        data-hint={say.before}
        disabled={now === 0}
        onClick={() => go(now - 1)}
      >
        <Shape d="M15 5.8 8.8 12l6.2 6.2" />
      </button>
      {lightPageList(count, now).map((n, i) =>
        n < 0 ? (
          <i key={`gap ${i}`}>…</i>
        ) : (
          <button
            key={n}
            type="button"
            aria-label={say.page(n + 1)}
            aria-current={n === now ? "page" : undefined}
            onClick={() => n !== now && go(n)}
          >
            {n + 1}
          </button>
        )
      )}
      <button
        type="button"
        aria-label={say.after}
        data-hint={say.after}
        disabled={now >= count - 1}
        onClick={() => go(now + 1)}
      >
        <Shape d="M9 5.8l6.2 6.2L9 18.2" />
      </button>
    </nav>
  )
}

export type LightSort = { key: string; dir: 1 | -1 }
export type LightColumn<Row> = {
  key: string
  label: React.ReactNode
  /** What stands in the cell. Without it: row[key]. */
  show?: (row: Row) => React.ReactNode
  /** What the rows are sorted by. Without it: row[key]. */
  value?: (row: Row) => string | number
  /** False: this column cannot be sorted. */
  sort?: boolean
  /** Which way the first click sorts. 1 = small ones first. */
  first?: 1 | -1
  /** Numbers stand on the right. */
  num?: boolean
  strong?: boolean
  /** Long words are cut, and shown whole when someone rests on them (needs LightHints). */
  cut?: boolean
  /** The line of the row gets thicker here, by amount(row). */
  bar?: boolean
  width?: string | number
  className?: string
}
export type LightTableProps<Row> = Plain<"div"> &
  Colored & {
    "aria-label": string
    columns: LightColumn<Row>[]
    rows: Row[]
    /** A name for each row that never changes. */
    rowKey: (row: Row) => string
    /** With sort the page sorts the rows. Without it the table sorts the rows it has. */
    sort?: LightSort
    defaultSort?: LightSort
    onSortChange?: (sort: LightSort) => void
    /** False: rows cannot be chosen. */
    pick?: boolean
    picked?: string | null
    defaultPicked?: string | null
    onPickedChange?: (key: string, row: Row) => void
    /** Tick boxes at the front. */
    ticks?: boolean
    ticked?: string[]
    defaultTicked?: string[]
    onTickedChange?: (keys: string[]) => void
    amount?: (row: Row) => number | null
    /** The biggest amount there is, when not every row is on this page. */
    most?: number
    /** Rows are still coming: true or how many. */
    loading?: boolean | number
    /** Shown when there are no rows. A bold line and a paragraph look right. */
    empty?: React.ReactNode
    /** The keyboard goes past the last row (1) or the first one (-1): turn the page here. */
    onEdge?: (direction: 1 | -1) => void
    words?: { all?: string; one?: string | ((row: Row) => string); wait?: string }
  }

/** A real table. The line under a row lights up when it is chosen. */
export function LightTable<Row>({
  "aria-label": label,
  columns,
  rows,
  rowKey,
  sort,
  defaultSort,
  onSortChange,
  pick = true,
  picked,
  defaultPicked = null,
  onPickedChange,
  ticks = false,
  ticked,
  defaultTicked = [],
  onTickedChange,
  amount,
  most,
  loading = false,
  empty,
  onEdge,
  words,
  color = "ice",
  className,
  ...props
}: LightTableProps<Row>) {
  const [ownSort, setOwnSort] = React.useState(defaultSort)
  const [ownPicked, setOwnPicked] = React.useState(defaultPicked)
  const [ownTicked, setOwnTicked] = React.useState(defaultTicked)
  const by = sort ?? ownSort
  const chosen = picked === undefined ? ownPicked : picked
  const marked = ticked ?? ownTicked
  const wait = loading === true ? 8 : Number(loading)

  let list = rows
  const column = !sort && by && columns.find((c) => c.key === by.key)
  if (column) {
    const read = (row: Row) =>
      column.value?.(row) ?? ((row as Record<string, unknown>)[column.key] as string | number)
    list = [...rows].sort((a, b) => {
      const x = read(a)
      const y = read(b)
      return (typeof x === "string" ? x.localeCompare(String(y)) : x - Number(y)) * by.dir
    })
  }
  const keys = list.map(rowKey)
  const here = keys.filter((key) => marked.includes(key))
  const edge = React.useRef(0)

  const { ref, handle } = useLine<HTMLDivElement>(startTable, {
    color,
    most,
    pick,
    loading: wait,
    onPick: (index: number) => {
      setOwnPicked(keys[index])
      onPickedChange?.(keys[index], list[index])
    },
    onEdge:
      onEdge &&
      ((way: 1 | -1) => {
        edge.current = way
        setTimeout(() => (edge.current = 0), 2000)
        onEdge(way)
      }),
  })

  // The light reads the ticks from the page.
  const seen = here.join("\n")
  React.useEffect(() => handle.current?.sync?.(), [seen, handle])

  // The page was turned by keyboard: go on in the first or the last row.
  const shown = keys.join("\n")
  React.useEffect(() => {
    const way = edge.current
    const focus = document.activeElement
    edge.current = 0
    if (way && (focus === document.body || ref.current?.contains(focus)))
      handle.current?.focusRow?.(way > 0 ? 0 : shown.split("\n").length - 1)
  }, [shown, handle, ref])

  const tick = (names: string[], on: boolean) => {
    const rest = marked.filter((key) => !names.includes(key))
    const next = on ? [...rest, ...names] : rest
    setOwnTicked(next)
    onTickedChange?.(next)
  }
  const turn = (c: LightColumn<Row>) => {
    const dir = by?.key === c.key ? (-by.dir as 1 | -1) : (c.first ?? -1)
    setOwnSort({ key: c.key, dir })
    onSortChange?.({ key: c.key, dir })
  }
  const one = (row: Row) =>
    typeof words?.one === "function" ? words.one(row) : (words?.one ?? "Choose this row")
  const width = columns.length + (ticks ? 1 : 0)

  return (
    <div ref={ref} data-slot="light-table" className={cn("light-table", className)} {...props}>
      <table role="grid" aria-label={label}>
        <thead>
          <tr>
            {ticks && (
              <th className="light-tick">
                <input
                  type="checkbox"
                  aria-label={words?.all ?? "Choose all on this page"}
                  checked={keys.length > 0 && here.length === keys.length}
                  onChange={(event) => tick(keys, event.target.checked)}
                />
              </th>
            )}
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                style={{ width: c.width }}
                className={cn(c.num && "num", c.strong && "strong", c.bar && "bar", c.className)}
                aria-sort={
                  c.sort === false
                    ? undefined
                    : by?.key !== c.key
                      ? "none"
                      : by.dir < 0
                        ? "descending"
                        : "ascending"
                }
              >
                {c.sort === false ? (
                  c.label
                ) : (
                  <button type="button" onClick={() => turn(c)}>
                    {c.label}
                  </button>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {wait > 0 ? (
            <tr className="light-wait">
              <td colSpan={width} style={{ height: wait * 44 }}>
                {words?.wait ?? "Loading"}
              </td>
            </tr>
          ) : list.length ? (
            list.map((row, i) => (
              <tr
                key={keys[i]}
                data-line=""
                data-amount={amount?.(row) ?? undefined}
                aria-selected={pick ? keys[i] === chosen : undefined}
              >
                {ticks && (
                  <td className="light-tick">
                    <input
                      type="checkbox"
                      tabIndex={-1}
                      aria-label={one(row)}
                      checked={marked.includes(keys[i])}
                      onChange={(event) => tick([keys[i]], event.target.checked)}
                    />
                  </td>
                )}
                {columns.map((c) => {
                  const cell =
                    c.show?.(row) ?? ((row as Record<string, unknown>)[c.key] as React.ReactNode)
                  return (
                    <td
                      key={c.key}
                      className={cn(c.num && "num", c.strong && "strong", c.className)}
                    >
                      {c.cut ? (
                        <span className="light-cut" data-cut="">
                          {cell}
                        </span>
                      ) : (
                        cell
                      )}
                    </td>
                  )
                })}
              </tr>
            ))
          ) : (
            <tr className="light-empty">
              <td colSpan={width}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
