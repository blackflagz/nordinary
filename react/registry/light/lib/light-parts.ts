// Nordinary, MIT licence, (c) 2026 Hamza Atabrour
// Icons, writing field, choosing field, window and short note. No dependencies. They draw only while something moves.

import { lightCore, type LightColor } from "@/registry/light/lib/light-engine"
import type { LineHandle } from "@/registry/light/lib/light-lines"
import { waveCore } from "@/registry/light/lib/light-wave"

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions */
export type LightIconName =
  | "mail"
  | "bell"
  | "calendar"
  | "file"
  | "folder"
  | "trash"
  | "lock"
  | "user"
  | "home"
  | "clock"
  | "search"
  | "eye"
  | "copy"
  | "card"
  | "chart"
  | "settings"
  | "image"
  | "bookmark"
  | "heart"
  | "phone"
  | "download"
  | "upload"
  | "link"
  | "edit"
  | "plus"
  | "minus"
  | "check"
  | "close"
  | "down"
  | "up"
  | "left"
  | "right"
  | "arrow"
  | "more"
  | "menu"
  | "filter"
  | "sort"
export type PartKind = "icon" | "iconrow" | "input" | "select" | "dialog"
export type PartHandle = LineHandle & {
  open?: () => void
  close?: (value?: string) => void
  readonly isOpen?: boolean
}
export type LightToastOptions = {
  /** One word to click. Without it: Close. */
  action?: string
  onAction?: () => void
  /** Seconds. It waits while the mouse is on it. */
  time?: number
  /** A ready-made name or any CSS color. */
  color?: LightColor
  /** It is gone, by itself or by a click. */
  onClose?: () => void
}

let made: any = null
/** The parts themselves, for pieces that live in their own file. Only in the browser. */
export function partsCore(): any {
  return (made ??= start())
}
/** Puts one of the parts on an element. Call it in the browser, after the element is on the page. */
export function createPart(
  kind: PartKind,
  element: HTMLElement,
  options: Record<string, unknown> = {},
): PartHandle {
  return partsCore()[kind](element, options)
}
/** A short note at the lower edge of the window. Its light is the time that is left. Call it after a click. */
export function lightToast(text: string, options: LightToastOptions = {}): { close: () => void } {
  return partsCore().toast(text, options)
}
/** The lines of every icon, on a square of 24. */
export function lightIcons(): Record<LightIconName, string> {
  return partsCore().icons
}

function start() {
  const root: any = { Light: lightCore() }
  waveCore()
  {
    const box = (a: any, b: any, t: any, y = 20) =>
      `M${a} ${y}V${t + 2}a2 2 0 0 1 2-2H${b - 2}a2 2 0 0 1 2 2V${y}` // a body with no lower edge
    const icons: any = {
      mail: box(3, 21, 5.5, 18.5) + "M3.7 7.2 12 13.4l8.3-6.2",
      bell: "M4.8 17.4C6.1 15.7 6.5 14 6.5 10.6a5.5 5.5 0 0 1 11 0c0 3.4.4 5.1 1.7 6.8M9.9 20.2a2.4 2.4 0 0 0 4.2 0",
      calendar: box(3.8, 20.2, 5.2, 20) + "M8 3v4M16 3v4M3.8 10.6h16.4",
      file: "M5.5 20.5V5a2 2 0 0 1 2-2h6l5 5v12.5M13.5 3v5h5",
      folder: "M3.2 19V6.5a2 2 0 0 1 2-2h3.9l2.3 2.7h7.4a2 2 0 0 1 2 2V19",
      trash: "M4 6.3h16M9 6.3V3.6h6v2.7M6 6.3l.9 14.2M18 6.3l-.9 14.2M12 10.4v6",
      lock: box(5, 19, 10.4, 20.5) + "M8 10.4V7.3a4 4 0 0 1 8 0v3.1",
      user: "M15.8 7.6a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 0 1 7.6 0ZM4.6 20.5c.7-4.1 3.6-6.4 7.4-6.4s6.7 2.3 7.4 6.4",
      home: "M4.6 20.5v-10L12 3.8l7.4 6.7v10",
      clock: "M8.7 19.8a8.5 8.5 0 1 1 6.6 0M12 7.2V12l3.2 2.1",
      search: "M8.4 16.7a6.6 6.6 0 1 1 6.6-1.6l5.4 5.3",
      eye: "M2.8 13.2C5 8.8 8.2 6.6 12 6.6s7 2.2 9.2 6.6M14.9 13.6a2.9 2.9 0 1 1-5.8 0 2.9 2.9 0 0 1 5.8 0Z",
      copy: box(8.4, 20, 8.4, 20.5) + "M4 15.6V5.5a2 2 0 0 1 2-2h9.6",
      card: box(2.8, 21.2, 5.2, 18.8) + "M2.8 10h18.4",
      chart: "M5 20v-6.5M12 20V4.5M19 20V9.5",
      settings:
        "M3.5 7.5h8.2M16.9 7.5h3.6M3.5 16.5h3.6M12.3 16.5h8.2M16.9 7.5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0ZM12.3 16.5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0Z",
      image: box(3.2, 20.8, 4.4, 19.6) + "M3.6 17.4 9 11.8l3.9 4 2.6-2.5 4.9 4.6M16.6 8.9h.01",
      bookmark: "M6 20.2V5.2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15M9.6 17.6 12 15.8l2.4 1.8",
      heart:
        "M9.6 18.4C6 15.6 3.4 13 3.4 9.5a4.6 4.6 0 0 1 8.6-2.3 4.6 4.6 0 0 1 8.6 2.3c0 3.5-2.6 6.1-6.2 8.9",
      phone: "M7 20.5V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15.5M10.8 6.2h2.4",
      download: "M12 3.5v12.2M7 11l5 4.9 5-4.9M4.6 20.3h14.8",
      upload: "M12 16.2V4M7 8.8 12 3.9l5 4.9M4.6 20.3h14.8",
      link: "M10 14.2a4 4 0 0 0 6 .4l3-3a4.1 4.1 0 0 0-5.8-5.8l-1.5 1.5M14 9.8a4 4 0 0 0-6-.4l-3 3a4.1 4.1 0 0 0 5.8 5.8l1.5-1.5",
      edit: "M4.5 19.5l.9-4.3L16 4.6a1.9 1.9 0 0 1 2.7 0l.7.7a1.9 1.9 0 0 1 0 2.7L8.8 18.6l-4.3.9ZM14 6.6l3.4 3.4",
      plus: "M12 4.8v14.4M4.8 12h14.4",
      minus: "M4.8 12h14.4",
      check: "M4.8 12.6l4.7 4.7L19.4 7.2",
      close: "M6 6l12 12M18 6 6 18",
      down: "M5.8 9l6.2 6.2L18.2 9",
      up: "M5.8 15 12 8.8l6.2 6.2",
      left: "M15 5.8 8.8 12l6.2 6.2",
      right: "M9 5.8l6.2 6.2L9 18.2",
      arrow: "M4.5 12h14.8M13.2 5.8l6.2 6.2-6.2 6.2",
      more: "M5.5 12h.01M12 12h.01M18.5 12h.01",
      menu: "M4 7h16M4 12h16M4 17h10",
      filter: "M4 6.5h16M7 12h10M10 17.5h4",
      sort: "M8 4.5v14.8M4 15.4l4 4 4-4M16 19.5V4.7M12.6 8 16 4.5 19.4 8",
    }
    const draw = (name: any, line?: any) =>
      `<svg viewBox="0 0 24 24" aria-hidden="true"${line ? ` style="--line:${line}"` : ""}><path d="${icons[name] || ""}"/></svg>`
    Object.assign(root.Light, {
      icons,
      icon(el: any, o: any) {
        let name: any = o.name
        el.insertAdjacentHTML("beforeend", draw(name, o.line))
        const svg = el.lastElementChild,
          g: any = root.Light.glyph(el, { ...o, paths: icons[name] || "" }),
          host = el.closest("button,a,label"),
          soft = (on: any) => () => g.set({ near: on && !host.disabled }),
          ears = host
            ? [
                ["pointerenter", soft(true)],
                ["pointerleave", soft(false)],
              ]
            : []
        for (const [t, f] of ears) host.addEventListener(t, f)
        return {
          el,
          set(n: any) {
            const v: any = { ...n }
            if (n.name && n.name !== name) {
              name = n.name
              v.paths = icons[name] || ""
              svg.firstElementChild.setAttribute("d", v.paths)
            }
            g.set(v)
            return this
          },
          destroy() {
            for (const [t, f] of ears) host.removeEventListener(t, f)
            g.destroy()
            svg.remove()
          },
        }
      },
      // one light for the whole row: choosing an icon puts the one before it out
      iconrow(el: any, o: any = {}) {
        const all = [...el.children],
          off: any = [],
          ear = (n: any, t: any, f: any) => {
            n.addEventListener(t, f)
            off.push(() => n.removeEventListener(t, f))
          }
        let now: any =
          o.active ??
          Math.max(
            0,
            all.findIndex((b) => b.getAttribute("aria-checked") === "true"),
          )
        const page: any = root.Light.core.tone(el)
        off.push(page.stop)
        el.setAttribute("role", "radiogroup")
        const g: any = all.map((b, i) => {
            const s = document.createElement("span")
            b.type = "button"
            b.append(s)
            b.setAttribute("role", "radio")
            return root.Light.icon(s, {
              name: b.dataset.icon,
              on: i === now,
              color: o.color || "ice",
            })
          }),
          mark = () =>
            all.forEach((b, i) => {
              b.setAttribute("aria-checked", i === now)
              b.tabIndex = i === now ? 0 : -1
              g[i].set({ on: i === now })
            }),
          go = (i: any, tell?: any) => {
            if (i === now || !all[i]) return
            now = i
            mark()
            if (tell && o.onChange) o.onChange(i, all[i].dataset.icon)
          }
        mark()
        all.forEach((b, i) => ear(b, "click", () => go(i, true)))
        ear(el, "keydown", (e: any) => {
          const n: any = all.length,
            ways: any = {
              ArrowRight: now + 1,
              ArrowDown: now + 1,
              ArrowLeft: now - 1,
              ArrowUp: now - 1,
              Home: 0,
              End: n - 1,
            },
            j = ways[e.key]
          if (j === undefined) return
          e.preventDefault()
          go((j + n) % n, true)
          all[now].focus()
        })
        return {
          set(n: any) {
            if ("active" in n) go(n.active)
            if (n.color) g.forEach((x: any) => x.set({ color: n.color }))
            return this
          },
          get active() {
            return now
          },
          destroy() {
            off.forEach((f: any) => f())
            g.forEach((x: any) => x.destroy())
            all.forEach((b) => b.querySelector("span")?.remove())
          },
        }
      },
    })
  }
  {
    const L = root.Light,
      on: any = (off: any, el: any, t: any, f: any, o: any) => {
        el.addEventListener(t, f, o)
        off.push(() => el.removeEventListener(t, f, o))
      },
      make = (tag: any, cls: any, html = "") => {
        const n: any = document.createElement(tag)
        n.className = cls
        n.innerHTML = html
        return n
      }
    const say: any = (() => {
      let n: any
      return (t: any) => {
        if (!n) {
          n = make("div", "light-hush")
          n.setAttribute("role", "status")
          document.body.append(n)
        }
        n.textContent = ""
        setTimeout(() => {
          n.textContent = t
        }, 60)
      }
    })()
    let count: any = 0
    const id = () => "light-" + ++count
    // black or white page? the part says it on itself, parts.css has the two sets of colors
    const page: any = (off: any, el: any, from: any) => {
      const p = L.core.tone(el, from)
      off.push(p.stop)
      return p
    }

    // a field has no box. a thin line, and the light runs along it from where you touched it
    L.input = (el: any, o: any = {}) => {
      const off: any = []
      page(off, el)
      const f: any = el.querySelector("input,textarea"),
        line = make("i", "light-line"),
        note = make("em", "light-note")
      note.id = id()
      el.append(line, note)
      let bad: any = "",
        from: any = null,
        held: any = false
      const g: any = L.glide(line, {
          color: o.color || "ice",
          solid: 1.5,
          pour: 15,
          radius: 1,
          rate: 13,
        }),
        show = () => {
          const lit = held || !!bad
          g.set({
            pour: bad ? 7 : 15,
            color: bad ? "neon" : o.color || "ice",
            from: from === null ? [line.clientWidth * 0.12] : [from],
            at: lit ? [0, 0, line.clientWidth, line.clientHeight] : null,
          })
        }
      on(off, el, "pointerdown", (e: any) => {
        const r = line.getBoundingClientRect()
        from = Math.min(
          line.clientWidth,
          Math.max(0, (e.clientX - r.left) / L.core.zoomed(line, r)),
        )
      })
      on(off, f, "focus", () => {
        held = true
        show()
      })
      on(off, f, "blur", () => {
        held = false
        from = null
        if (o.check) api.set({ error: o.check(f.value) || "" })
        show()
      })
      on(off, f, "input", () => {
        if (bad) api.set({ error: o.check ? o.check(f.value) || "" : "" })
      })
      const ro = new ResizeObserver(() => {
        if (held || bad) show()
      })
      ro.observe(line)
      const api: any = {
        set(n: any) {
          if ("error" in n && n.error !== bad) {
            bad = n.error
            if (bad) note.textContent = bad
            el.toggleAttribute("data-error", !!bad)
            f.toggleAttribute("aria-invalid", !!bad)
            if (bad) {
              f.setAttribute("aria-invalid", "true")
              f.setAttribute("aria-describedby", note.id)
            } else {
              f.removeAttribute("aria-describedby")
            }
            show()
          }
          if (n.color) {
            o.color = n.color
            show()
          }
          return api
        },
        get error() {
          return bad
        },
        check() {
          if (o.check) api.set({ error: o.check(f.value) || "" })
          return !bad
        },
        destroy() {
          off.forEach((x: any) => x())
          ro.disconnect()
          g.destroy()
          line.remove()
          note.remove()
        },
      }
      return api
    }

    L.select = (el: any, o: any = {}) => {
      L.core.warm([6, true], [6, false])
      const off: any = []
      page(off, el)
      const real = el.querySelector("select"),
        name: any = el.querySelector("span"),
        btn = make("button", "light-choice", "<b></b>"),
        line = make("i", "light-line"),
        arrow = make("span", ""),
        pop = make("div", "light-menu")
      let open: any = false,
        at: any = -1,
        typed: any = "",
        when: any = 0,
        g: any = null,
        icon: any = null
      name.id = name.id || id()
      pop.id = id()
      btn.type = "button"
      btn.id = id()
      btn.append(arrow)
      if (L.icon) icon = L.icon(arrow, { name: "down", line: 1.8 })
      btn.setAttribute("role", "combobox")
      btn.setAttribute("aria-haspopup", "listbox")
      btn.setAttribute("aria-expanded", "false")
      btn.setAttribute("aria-controls", pop.id)
      btn.setAttribute("aria-labelledby", name.id + " " + btn.id)
      pop.setAttribute("role", "listbox")
      pop.setAttribute("aria-labelledby", name.id)
      if (pop.showPopover) pop.popover = "manual"
      real.tabIndex = -1
      real.setAttribute("aria-hidden", "true")
      real.classList.add("light-hush")
      el.append(btn, line, pop)
      const lg = L.glide(line, {
        color: o.color || "ice",
        solid: 1.5,
        pour: 15,
        radius: 1,
        rate: 13,
      })
      const rows = () => [...pop.children].filter((n) => n.getAttribute("role") === "option"),
        text = () => {
          btn.firstChild.textContent = real.selectedOptions[0]
            ? real.selectedOptions[0].textContent
            : ""
        }
      const build = () => {
        if (g) g.destroy()
        pop.innerHTML = ""
        ;[...real.options].forEach((p, i) => {
          const n: any = make("div", "")
          n.textContent = p.textContent
          if (p.dataset.note)
            (n.append(make("small", "", "")), (n.lastChild.textContent = p.dataset.note))
          n.setAttribute("role", "option")
          if (p.disabled) n.setAttribute("aria-disabled", "true")
          n.id = pop.id + "-" + i
          pop.append(n)
        })
        g = L.glide(pop, {
          color: o.color || "ice",
          solid: 40,
          pour: 9,
          radius: 10,
          room: 0,
          rate: 24,
        })
      }
      const mark = (i: any, quiet?: any) => {
        const r = rows()
        if (!r.length) return
        at = Math.min(r.length - 1, Math.max(0, i))
        r.forEach((n, j) => {
          n.toggleAttribute("data-on", j === at)
          n.setAttribute("aria-selected", j === real.selectedIndex)
        })
        btn.setAttribute("aria-activedescendant", r[at].id)
        g.set({ at: r[at] })
        if (!quiet) r[at].scrollIntoView({ block: "nearest" })
      }
      const place = () => {
        const z = pop.currentCSSZoom || 1,
          r = btn.getBoundingClientRect(),
          h = pop.offsetHeight * z,
          up = r.bottom + h > innerHeight && r.bottom - h > 0
        pop.style.left = r.left / z + "px"
        pop.style.width = r.width / z + "px"
        pop.style.top = (up ? r.bottom + 1 - h : r.bottom + 1) / z + "px"
        pop.dataset.up = up ? "1" : ""
      }
      const show = () => {
          if (open) return
          open = true
          build()
          pop.classList.add("is-open")
          if (pop.showPopover) pop.showPopover()
          place()
          btn.setAttribute("aria-expanded", "true")
          el.dataset.open = ""
          mark(real.selectedIndex)
          lg.set({
            from: [line.clientWidth * (getComputedStyle(el).direction === "rtl" ? 0.12 : 0.88)],
            at: [0, 0, line.clientWidth, line.clientHeight],
          })
          if (icon) icon.set({ on: true })
        },
        hide = () => {
          if (!open) return
          open = false
          pop.classList.remove("is-open")
          if (pop.hidePopover) pop.hidePopover()
          btn.setAttribute("aria-expanded", "false")
          btn.removeAttribute("aria-activedescendant")
          delete el.dataset.open
          lg.set({ at: null })
          if (icon) icon.set({ on: false })
        },
        dead = (i: any) => real.options[i].disabled,
        /* the next one that can be chosen, from i on */ free = (i: any, d: any) => {
          const n: any = real.options.length
          for (i = Math.min(n - 1, Math.max(0, i)); i >= 0 && i < n; i += d) if (!dead(i)) return i
          return at
        },
        take = (i: any) => {
          if (dead(i)) return
          const was = real.selectedIndex
          real.selectedIndex = i
          text()
          hide()
          if (was !== i) {
            real.dispatchEvent(new Event("input", { bubbles: true }))
            real.dispatchEvent(new Event("change", { bubbles: true }))
          }
        }
      on(off, btn, "click", (e: any) => {
        e.preventDefault()
        if (open) hide()
        else show()
      })
      on(off, el, "click", (e: any) => {
        if (!btn.contains(e.target)) e.preventDefault()
      })
      on(off, pop, "pointermove", (e: any) => {
        const i = rows().indexOf(e.target.closest("[role=option]"))
        if (i >= 0 && i !== at && !dead(i)) mark(i, true)
      })
      on(off, pop, "click", (e: any) => {
        const i = rows().indexOf(e.target.closest("[role=option]"))
        e.preventDefault()
        e.stopPropagation()
        if (i >= 0 && !dead(i)) {
          take(i)
          btn.focus({ preventScroll: true })
        }
      })
      on(off, pop, "pointerdown", (e: any) => {
        if (e.pointerType === "mouse") e.preventDefault()
      })
      on(off, btn, "keydown", (e: any) => {
        const k = e.key,
          n: any = real.options.length,
          ways: any = {
            ArrowDown: at + 1,
            ArrowUp: at - 1,
            Home: 0,
            End: n - 1,
            PageDown: at + 5,
            PageUp: at - 5,
          },
          step = ways[k]
        if (step !== undefined) {
          e.preventDefault()
          if (!open) show()
          else mark(free(step, /Up|End/.test(k) ? -1 : 1))
        } else if ((k === "Enter" || k === " ") && open) {
          e.preventDefault()
          take(at)
        } else if (k === "Escape" && open) {
          e.preventDefault()
          e.stopPropagation()
          hide()
        } else if (k === "Tab") {
          if (open) take(at)
        } else if (k.length === 1 && k !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const t = Date.now()
          typed = t - when > 700 ? k : typed + k
          when = t
          const o_ = [...real.options],
            s = open ? at : real.selectedIndex
          for (let j = typed.length > 1 ? 0 : 1; j <= n; j++) {
            const i = (s + j) % n
            if (!dead(i) && o_[i].textContent.toLowerCase().startsWith(typed.toLowerCase())) {
              if (open) mark(i)
              else {
                take(i)
              }
              break
            }
          }
        }
      })
      on(off, btn, "blur", () =>
        setTimeout(() => {
          if (!el.contains(document.activeElement) && document.activeElement !== btn) hide()
        }),
      )
      on(off, document, "pointerdown", (e: any) => {
        if (open && !el.contains(e.target) && !pop.contains(e.target)) hide()
      })
      on(
        off,
        window,
        "scroll",
        (e: any) => {
          if (open && !pop.contains(e.target)) place()
        },
        { capture: true, passive: true },
      )
      on(off, window, "resize", () => {
        if (open) {
          place()
          g.set({})
        }
      })
      on(off, real, "change", text)
      text()
      const able = () => {
          btn.disabled = real.disabled
          if (real.disabled) hide()
        },
        mo = new MutationObserver(able)
      mo.observe(real, { attributes: true, attributeFilter: ["disabled"] })
      off.push(() => mo.disconnect())
      able()
      return {
        set(n: any) {
          if (n.color) {
            o.color = n.color
            lg.set({ color: n.color })
            if (g) g.set({ color: n.color })
          }
          if ("value" in n) {
            real.value = n.value
            text()
          }
          if (n.open !== undefined) (n.open ? show : hide)()
        },
        destroy() {
          hide()
          off.forEach((f: any) => f())
          if (g) g.destroy()
          lg.destroy()
          if (icon) icon.destroy()
          for (const n of [btn, line, pop]) n.remove()
          real.classList.remove("light-hush")
          real.removeAttribute("aria-hidden")
          real.tabIndex = 0
        },
      }
    }

    // the whole note is lit, and the light drains with the time that is left
    L.core.warm([7, false])
    const END = 22
    let stack: any = null
    L.toast = (text: any, o: any = {}) => {
      if (!stack) {
        stack = make("div", "light-toasts")
        stack.setAttribute("role", "region")
        stack.setAttribute("aria-label", "Notifications")
        document.body.append(stack)
        L.core.tone(stack, document.body)
      }
      if (stack.showPopover) {
        stack.popover = "manual"
        document.body.append(stack)
        if (!stack.matches(":popover-open")) stack.showPopover()
      } else document.body.append(stack)
      const n: any = make("div", "light-toast"),
        t = make("span", "")
      t.textContent = text
      t.dataset.ink = ""
      n.append(t)
      const off: any = []
      let left: any = 1,
        hold: any = false,
        last: any = performance.now(),
        raf: any = 0,
        gone: any = false
      const time = (o.time || 6) * 1000,
        b = make("button", "")
      b.type = "button"
      b.dataset.ink = ""
      b.textContent = o.action || "Close"
      n.append(b)
      stack.append(n)
      say(text + (o.action ? ". " + o.action : ""))
      /* the light stops before the action word, so that word is never half black and half white */ const full =
          (n.offsetWidth - b.offsetWidth - 8 - END) / (n.offsetWidth || 1),
        g: any = L.load(n, {
          color: o.color || "ice",
          value: full,
          rest: true,
          inside: true,
          soft: 46,
          pour: 24,
          rate: 30,
        })
      const close: any = () => {
          if (gone) return
          gone = true
          cancelAnimationFrame(raf)
          n.classList.add("is-gone")
          setTimeout(() => {
            off.forEach((f: any) => f())
            g.destroy()
            n.remove()
            if (!stack.children.length && stack.hidePopover && stack.matches(":popover-open"))
              stack.hidePopover()
          }, 260)
          if (o.onClose) o.onClose()
        },
        tick = (m: any) => {
          const d = Math.min(100, m - last)
          last = m
          if (!hold && !document.hidden) {
            left -= d / time
            g.set({ value: Math.max(0, left) * full })
          }
          if (left <= 0) close()
          else if (!gone) raf = requestAnimationFrame(tick)
        }
      on(off, b, "click", () => {
        if (o.action && o.onAction) o.onAction()
        close()
      })
      on(off, n, "pointerenter", () => {
        hold = true
      })
      on(off, n, "pointerleave", () => {
        hold = false
      })
      on(off, n, "focusin", () => {
        hold = true
      })
      on(off, n, "focusout", () => {
        hold = false
      })
      on(off, n, "keydown", (e: any) => {
        if (e.key === "Escape") close()
      })
      raf = requestAnimationFrame(tick)
      return { el: n, close }
    }

    L.dialog = (d: any, o: any = {}) => {
      const off: any = []
      page(off, d, d.parentElement || document.body)
      const main = d.querySelector("[data-main]"),
        foot = d.querySelector(".light-edge")
      let g: any = null,
        back: any = null,
        had: any = null
      if (!d.hasAttribute("aria-labelledby")) {
        const h = d.querySelector("h1,h2,h3")
        if (h) {
          h.id = h.id || id()
          d.setAttribute("aria-labelledby", h.id)
        }
      }
      // the button that opened the window says so while it is open, and keeps its light. Safari gives a clicked button no focus, so ask the click
      const freed = () => {
        if (!back || !back.setAttribute) return
        if (had === null) back.removeAttribute("aria-expanded")
        else back.setAttribute("aria-expanded", had)
      }
      // the light reaches the clicked button first, then the window fades: a movement is never cut in half
      let way: any = 0
      const go = (c: any) => {
        if (way) return
        const v: any = c.dataset.close,
          moves =
            foot &&
            foot.contains(c) &&
            c !== (foot.querySelector("[data-main]") || foot.firstElementChild) &&
            !(g && g.piece && g.piece.how() === "off")
        if (moves)
          way = setTimeout(() => {
            way = 0
            api.close(v)
          }, 180)
        else api.close(v)
      }
      const api: any = {
        open() {
          if (d.open) return
          back = document.activeElement
          const ev: any = window.event
          if ((!back || back === document.body) && ev && ev.target && ev.target.closest)
            back = ev.target.closest("button,a") || back
          had = back === document.body || !back ? null : back.getAttribute("aria-expanded")
          if (back && back !== document.body) back.setAttribute("aria-expanded", "true")
          d.showModal()
          d.classList.remove("is-gone")
          if (foot && L.wave) {
            g = L.wave.edge(foot, { color: o.color || "ice" })
            g.sync()
          } else if (main)
            g = main.classList.contains("light-small")
              ? L.small(main, { color: o.color || "ice", hover: false })
              : L.button(main, { color: o.color || "ice", rest: o.color || "ice", hover: false })
        },
        close(v: any) {
          if (!d.open || d.classList.contains("is-gone")) return
          d.classList.add("is-gone")
          setTimeout(() => {
            d.close(v)
            d.classList.remove("is-gone")
            if (g) g.destroy()
            g = null
            if (back && back.focus) back.focus()
            freed()
            if (o.onClose) o.onClose(v)
          }, 170)
        },
        set(n: any) {
          Object.assign(o, n)
          if (g && n.color) g.set({ color: n.color })
          return api
        },
        get isOpen() {
          return d.open
        },
        destroy() {
          off.forEach((f: any) => f())
          clearTimeout(way)
          if (d.open) {
            freed()
            d.close()
          }
          if (g) g.destroy()
          g = null
        },
      }
      on(off, d, "cancel", (e: any) => {
        e.preventDefault()
        if (!way) api.close("")
      })
      on(off, d, "click", (e: any) => {
        const c = e.target.closest("[data-close]")
        if (c) go(c)
        else if (!way && e.target === d) {
          const r = d.getBoundingClientRect()
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            api.close("")
        }
      })
      return api
    }
  }
  return root.Light
}
