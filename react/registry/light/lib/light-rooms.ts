// Nordinary, MIT licence, (c) 2026 Hamza Atabrour
// Five parts that make room in a line: choose one, opening section, small panel, search and choose, side panel. No dependencies. They draw only while something moves.

import { linesCore, type LineHandle } from "@/registry/light/lib/light-lines"
import { waveCore } from "@/registry/light/lib/light-wave"

/* eslint-disable @typescript-eslint/no-explicit-any */
export type RoomKind = "choose" | "fold" | "panel" | "pick" | "side"
export type RoomHandle = LineHandle & {
  open: (from?: HTMLElement | null) => void
  close: () => void
  readonly isOpen: boolean
}

let made: any = null
/** The parts themselves, for pieces that live in their own file. Only in the browser. */
export function roomsCore(): any {
  return (made ??= start())
}
/** Puts one of the parts on an element. A small panel also needs options.panel, the element that comes down. Call it in the browser, after the element is on the page. */
export function createRoom(
  kind: RoomKind,
  element: HTMLElement,
  options: Record<string, unknown> = {},
): RoomHandle {
  roomsCore()
  return kind === "panel"
    ? made.panel(element, options.panel, options)
    : made[kind](element, options)
}

function start() {
  const root: any = { Light: linesCore() }
  waveCore()
  {
    const L = root.Light,
      core = L.core,
      calm = L.calm,
      {
        surface,
        hang,
        spring,
        bay,
        stroke,
        ramp,
        print,
        hug,
        c,
        cl,
        mix,
        make,
        rtl,
        icon,
        touch,
        room,
        within,
      } = L.lines,
      on: any = (off: any, el: any, t: any, f: any, o: any) => {
        el.addEventListener(t, f, o)
        off.push(() => el.removeEventListener(t, f, o))
      }
    let count = 0
    const id = () => "light-r" + ++count,
      soft = (x: any) => ((x = cl(x)), x * x * (3 - 2 * x)),
      tint = (a: any, b: any, t: any) => a.map((v: any, i: any) => mix(v, b[i], cl(t))),
      seen = (n: any) => n.matches(":focus-visible"),
      draw_ = (d: any) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,
      CHECK = draw_("M4.8 12.6l4.7 4.7L19.4 7.2"),
      CROSS = draw_("M5.5 5.5l13 13M18.5 5.5l-13 13"),
      NEXT =
        'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]'

    /* ---------- choose one. a rail beside the words. the chosen one is a tick box that lies on its side, and there is only one on the rail ---------- */
    L.choose = (el: any, o: any = {}) => {
      const off: any = [],
        RAIL = 6.5,
        DEEP = 22,
        HALF = 12,
        A = spring(0, 300),
        B = spring(0, 300),
        UP = spring(0, 420),
        HOT = spring(0, 420)
      let M: any = [],
        hot = -1,
        foc = false
      el.classList.add("light-choose")
      if (el.tagName !== "FIELDSET") el.setAttribute("role", "radiogroup")
      const inps = () => [...el.querySelectorAll("input[type=radio]")],
        turn = (p: any) => {
          const q = new Path2D()
          q.addPath(p, new DOMMatrix([0, 1, 1, 0, 0, 0]))
          return q
        }
      const s = surface(
        el,
        (x: any, _w: any, _h: any, t: any) => {
          if (!M.length) return
          const top = M[0].y - 19,
            end = M[M.length - 1].end,
            a = A.v,
            b = B.v,
            m = (a + b) / 2,
            up = UP.v,
            deep = DEEP * up - cl((b - a - 2 * HALF) * 0.12, 0, 9),
            hue = tint(t.line, t.body, up)
          const span = end - top,
            at = (v: any) => cl((v - top) / span),
            g = ramp(
              x,
              [0, top],
              [0, end],
              up > 0.01
                ? [
                    [0, t.line],
                    [at(a - 58), t.line],
                    [at(a - 8), hue],
                    [at(b + 8), hue],
                    [at(b + 58), t.line],
                    [1, t.line],
                  ]
                : [
                    [0, t.line],
                    [1, t.line],
                  ],
            )
          // the light goes out through the open side, the one on the rail
          if (up > 0.01) {
            const w = 30
            print(x, null, (q: any) => {
              q.save()
              q.translate(RAIL, m)
              q.scale(w, HALF + 13 + (b - a) * 0.3)
              const r = q.createRadialGradient(0, 0, 0, 0, 0, 1)
              for (const [u, v, k] of [
                [0, t.body, 0.85],
                [0.4, t.deep, 0.42],
                [1, t.deep, 0],
              ])
                r.addColorStop(u, c(v, k * up))
              q.fillStyle = r
              q.fillRect(-1, -1, 1, 2)
              q.restore()
            })
          }
          M.forEach((r: any, i: any) => {
            const free = up > 0.01 ? soft((Math.abs(m - r.y) - 14) / 18) : 1,
              n = i === hot ? HOT.v : 0
            if (free < 0.02) return
            x.globalAlpha = (r.off ? 0.4 : 1) * free
            x.fillStyle = c(tint(t.line, t.word, n * 0.7))
            x.fillRect(RAIL, r.y - 0.75, (10 + 4 * n) * free, 1.5)
            x.globalAlpha = 1
          })
          const p = new Path2D()
          p.moveTo(top, RAIL)
          if (up > 0.02) bay(p, a, b, RAIL, deep, 5, 6, 1.5)
          p.lineTo(end, RAIL)
          const f = new Path2D(p)
          f.closePath()
          const dead = M.some((r: any) => r.on && r.off)
          x.globalAlpha = dead ? 0.4 : 1
          if (up > 0.02) {
            x.fillStyle = dead
              ? c(t.hair)
              : ramp(
                  x,
                  [RAIL + deep, 0],
                  [RAIL, 0],
                  [
                    [0, t.body],
                    [0.5, t.body],
                    [1, t.hot],
                  ],
                )
            x.fill(turn(f))
          }
          stroke(x, turn(p), dead ? c(t.line) : g, 1.2)
          x.globalAlpha = 1
          if (foc && up > 0.5) {
            const r = new Path2D()
            r.roundRect(RAIL - 4, a - 4, deep + 9, b - a + 8, 9)
            stroke(x, r, c(t.word), 1.5)
          }
        },
        { out: [2, 0, 2, 34], from: el, color: o.color, mirror: true },
      )
      s.springs = [A, B, UP, HOT]
      const measure = () => {
          M = inps().map((n) => {
            const l = n.closest("label"),
              w = l.querySelector("span") || l,
              q = s.at(l),
              k = s.at(w)
            return {
              y: Math.round(k.y + Math.min(24, k.h) / 2) + 0.5,
              end: q.y + q.h - 6,
              on: n.checked,
              off: n.matches(":disabled"),
            }
          })
        },
        aim = (jump?: any) => {
          measure()
          const r = M.find((q: any) => q.on)
          if (!r) UP.to = 0
          else {
            const down = r.y > (A.to + B.to) / 2
            if (jump || UP.v < 0.05) {
              A.jump(r.y - HALF)
              B.jump(r.y + HALF)
            } else {
              A.s = down ? 170 : 440
              B.s = down ? 440 : 170
              A.to = r.y - HALF
              B.to = r.y + HALF
            }
            UP.to = 1
          }
          if (jump) UP.jump(UP.to)
          s.wake()
        }
      on(off, el, "change", (e: any) => {
        aim()
        if (o.onChange && e.target.checked) o.onChange(e.target.value, e.target)
      })
      on(off, el, "pointerover", (e: any) => {
        const l = e.target.closest("label"),
          i = l && !touch ? inps().indexOf(l.querySelector("input")) : -1
        if (i === hot && HOT.to) return
        if (i >= 0 && !M[i].off) {
          hot = i
          HOT.to = 1
        } else HOT.to = 0
        s.wake()
      })
      on(off, el, "pointerleave", () => {
        HOT.to = 0
        s.wake()
      })
      on(off, el, "focusin", (e: any) => {
        foc = seen(e.target)
        s.wake()
      })
      on(off, el, "focusout", () => {
        foc = false
        s.wake()
      })
      on(off, el, "keydown", () =>
        requestAnimationFrame(() => {
          foc = el.contains(document.activeElement)
          s.wake()
        }),
      )
      const form = el.closest("form")
      if (form) on(off, form, "reset", () => setTimeout(aim))
      const mo = new MutationObserver(() => aim())
      mo.observe(el, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["disabled", "checked"],
      })
      s.again = () => aim(true)
      aim(true)
      return {
        set(n: any) {
          if ("color" in n) s.paint(n.color)
          Object.assign(o, n)
          if ("value" in n) {
            for (const q of inps()) q.checked = q.value === String(n.value)
            delete o.value
            aim()
          }
          return this
        },
        get value() {
          const n = inps().find((q) => q.checked)
          return n ? n.value : null
        },
        destroy() {
          off.forEach((f: any) => f())
          mo.disconnect()
          s.destroy()
        },
      }
    }

    /* ---------- opening section. the line under the question steps down, the answer lies in the step ---------- */
    L.fold = (el: any, o: any = {}) => {
      const off: any = [],
        parts: any = []
      el.classList.add("light-fold")
      const tone = core.tone(el)
      const add = (d: any) => {
        const sum = d.querySelector("summary"),
          box = [...d.children].find((n) => n !== sum),
          stage = make("i", "light-fold-stage"),
          D = spring(0, 300, 0.95),
          HOT = spring(0, 420)
        let full = 0,
          head = 0,
          wish = d.open,
          foc = false
        box.classList.add("light-fold-in")
        if (!sum.querySelector("svg")) {
          sum.insertAdjacentHTML("beforeend", icon("down"))
          sum.lastElementChild.dataset.own = ""
        }
        stage.setAttribute("aria-hidden", "true")
        sum.append(stage)
        const put = (v: any) => {
          box.style.height = v >= full - 0.5 && wish ? "" : Math.max(0, v) + "px"
        }
        const s = surface(
          stage,
          (x: any, W: any, _h: any, t: any) => {
            const v = D.v,
              k = full ? cl(v / full) : 0,
              y = head - 0.6,
              G: any = 14,
              z = y + v,
              r = Math.min(14, v / 2),
              p = new Path2D(),
              rest = tint(t.hair, t.line, Math.max(HOT.v, k))
            put(v)
            if (!wish && v < 0.5 && d.open) {
              d.open = false
              box.style.height = ""
            }
            if (v < 1) {
              x.fillStyle = c(rest)
              x.fillRect(0, head - 1, W, 1)
            } else {
              p.moveTo(0, y)
              p.arcTo(G, y, G, z, r)
              p.arcTo(G, z, W, z, r)
              p.lineTo(W, z)
              const f = new Path2D()
              f.moveTo(G + 0.6, y)
              f.arcTo(G + 0.6, z - 0.6, W, z - 0.6, r)
              f.lineTo(W, z - 0.6)
              f.lineTo(W, y)
              f.closePath()
              print(x, f, (q: any) => {
                q.save()
                q.translate(G, z)
                q.scale(Math.min(W * 0.62, 330), Math.min(25, v))
                const g = q.createRadialGradient(0, 0, 0, 0, 0, 1)
                for (const [u, a, b] of [
                  [0, t.body, 0.9],
                  [0.3, t.deep, 0.5],
                  [1, t.deep, 0],
                ])
                  g.addColorStop(u, c(a, b * k))
                q.fillStyle = g
                q.fillRect(0, -1, 1, 1)
                q.restore()
              })
              stroke(
                x,
                p,
                ramp(
                  x,
                  [0, 0],
                  [W, 0],
                  [
                    [0, tint(rest, t.body, k * 0.5)],
                    [14 / W, tint(rest, t.body, k)],
                    [0.3, tint(rest, t.body, k)],
                    [0.85, rest],
                    [1, rest],
                  ],
                ),
                1.3,
              )
            }
            if (foc) {
              x.fillStyle = c(t.word)
              const w = s.at(sum.querySelector("span") || sum)
              x.fillRect(32, head - 9, Math.min(w.w, W - 70), 2.4)
            }
          },
          { from: el, color: o.color, mirror: true, out: [0, 0, 3, 0] },
        )
        s.springs = [D, HOT]
        const measure = () => {
            head = sum.offsetHeight
            full = d.open ? box.scrollHeight : full
            stage.style.height = head + full + "px"
          },
          go = (v: any, jump?: any) => {
            wish = v
            sum.toggleAttribute("data-open", v)
            if (v) {
              d.open = true
              box.style.height = ""
              measure()
              if (!jump) put(D.v)
            }
            if (jump) D.jump(v ? full : 0)
            else D.to = v ? full : 0
            s.wake()
          }
        on(off, sum, "click", (e: any) => {
          if (e.target.closest("a,button")) return
          e.preventDefault()
          const v = !wish
          if (v && o.one)
            parts.forEach((q: any) => {
              if (q.d !== d) q.go(false)
            })
          go(v)
          if (o.onChange)
            o.onChange(
              parts.findIndex((q: any) => q.d === d),
              v,
            )
        })
        on(off, d, "toggle", () => {
          if (d.open && !wish) go(true, true)
        })
        on(off, sum, "pointerenter", (e: any) => {
          if (e.pointerType !== "touch") {
            HOT.to = 1
            s.wake()
          }
        })
        on(off, sum, "pointerleave", () => {
          HOT.to = 0
          s.wake()
        })
        on(off, sum, "focus", () => {
          foc = seen(sum)
          s.wake()
        })
        on(off, sum, "blur", () => {
          foc = false
          s.wake()
        })
        const ro = new ResizeObserver(() => {
          if (wish && D.v === D.to && box.style.height === "") {
            const was = full
            measure()
            if (was !== full) {
              D.jump(full)
              s.draw()
            }
          }
        })
        ro.observe(box)
        s.again = () => {
          if (D.v === D.to) {
            measure()
            if (wish) D.jump(full)
          }
        }
        go(d.open, true)
        parts.push({
          d,
          go,
          s,
          end() {
            ro.disconnect()
            s.destroy()
            stage.remove()
            box.classList.remove("light-fold-in")
            box.style.height = ""
            sum.removeAttribute("data-open")
            const a = sum.querySelector("svg[data-own]")
            if (a) a.remove()
            if (!wish) d.open = false
          },
        })
      }
      ;[...el.querySelectorAll(":scope > details")].forEach(add)
      return {
        set(n: any) {
          Object.assign(o, n)
          if ("color" in n) parts.forEach((q: any) => q.s.paint(n.color))
          return this
        },
        open(i: any, v = true) {
          if (v && o.one)
            parts.forEach((q: any, j: any) => {
              if (j !== i) q.go(false)
            })
          if (parts[i]) parts[i].go(v)
        },
        destroy() {
          off.forEach((f: any) => f())
          parts.forEach((q: any) => q.end())
          tone.stop()
          el.classList.remove("light-fold")
        },
      }
    }

    /* ---------- small panel. it comes down out of the line under its button and takes the line with it. its floor becomes its buttons ---------- */
    L.panel = (btn: any, el: any, o: any = {}) => {
      btn.classList.add("light-opener")
      const off: any = [],
        PAD = 34,
        R = 18,
        H = spring(0, 360, 0.92),
        foot = el.querySelector(".light-edge"),
        tone = core.tone(btn),
        arrow =
          btn.querySelector("svg:last-child") || o.arrow === false
            ? null
            : (btn.insertAdjacentHTML("beforeend", icon("down")), btn.lastElementChild)
      let open: any = false,
        edge: any = null,
        away: any = null
      el.classList.add("light-panel")
      btn.classList.add("light-opener")
      btn.toggleAttribute("data-alone", !o.line)
      el.id = el.id || id()
      btn.setAttribute("aria-haspopup", "dialog")
      btn.setAttribute("aria-expanded", "false")
      btn.setAttribute("aria-controls", el.id)
      el.setAttribute("role", "dialog")
      if (!el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby"))
        el.setAttribute("aria-label", btn.textContent.trim())
      el.tabIndex = -1
      el.hidden = false
      const top = "showPopover" in el
      if (top) el.popover = "manual"
      else el.hidden = true
      const s = surface(
        el,
        (x: any, W: any, hh: any, t: any) => {
          const v = cl(H.v, 0, hh + 8),
            y = hh - v,
            Y = y + 0.6,
            r = foot ? 24 : 16,
            lean = foot ? 0 : 4,
            all = new Path2D()
          el.style.transform = y > 0.3 ? `translateY(${(-y).toFixed(2)}px)` : ""
          el.style.clipPath = y > 0.3 ? `inset(${y.toFixed(2)}px -60px -6px -60px)` : ""
          if (!open && v < 1) {
            gone()
            return
          }
          all.moveTo(-60, Y)
          bay(all, 0, W, Y, v - 0.6, R, r, lean)
          all.lineTo(W + 60, Y)
          const f = new Path2D(all)
          f.closePath()
          x.fillStyle = c(t.w ? t.page : t.sheet)
          x.fill(f)
          if (v > 4) x.fillRect(-R * 0.72, y, W + R * 1.44, 1.4)
          const line = ramp(
            x,
            [-60, 0],
            [W + 60, 0],
            [
              [0, t.line, 0],
              [44 / (W + 120), t.line],
              [1 - 44 / (W + 120), t.line],
              [1, t.line, 0],
            ],
          )
          // the floor between the feet of the buttons belongs to the buttons
          const bs = foot ? [...foot.querySelectorAll("button,a")].map((b) => s.at(b)) : []
          if (!bs.length) stroke(x, all, line, 1.2)
          else {
            const a = Math.min(...bs.map((b) => b.x)) - 6,
              b = Math.max(...bs.map((b) => b.x + b.w)) + 6,
              d = hh - 0.6,
              lo = new Path2D(),
              hi = new Path2D()
            lo.moveTo(-60, Y)
            lo.arcTo(0, Y, 0, d, Math.min(R, v / 2))
            lo.arcTo(0, d, a, d, Math.min(24, v / 2))
            hi.moveTo(b, d)
            hi.arcTo(W, d, W, Y, Math.min(24, v / 2))
            hi.arcTo(W, Y, W + 60, Y, Math.min(R, v / 2))
            hi.lineTo(W + 60, Y)
            stroke(x, lo, line, 1.2)
            stroke(
              x,
              hi,
              ramp(
                x,
                [b, 0],
                [W + 60, 0],
                [
                  [0, t.line, 0],
                  [0.3, t.line],
                  [W / (W + 60), t.line],
                  [1, t.line, 0],
                ],
              ),
              1.2,
            )
          }
        },
        { out: [0, 60, 4, 60], from: btn, color: o.color },
      )
      s.springs = [H]
      const place = () => {
          const l = room(btn),
            w = el.offsetWidth
          el.style.left = within(rtl(btn) ? l.r + PAD - w : l.x - PAD, w) + "px"
          el.style.top = (o.line ? o.line() : l.b - 1) + "px"
        },
        gone = () => {
          if (top) {
            if (el.matches(":popover-open")) el.hidePopover()
          } else el.hidden = true
        },
        inside = (n: any) =>
          el.contains(n) || btn.contains(n) || !!(n.closest && n.closest(".light-hang")),
        out = (e: any) => {
          if (!inside(e.target)) shut()
        }
      const show = (byKey: any) => {
        if (open) return
        open = true
        if (top) el.showPopover()
        else el.hidden = false
        if (foot && !edge && !foot.classList.contains("light-wave"))
          edge = L.wave.edge(foot, o.color ? { color: o.color } : {})
        place()
        H.v = 0
        H.to = el.offsetHeight
        btn.setAttribute("aria-expanded", "true")
        away = []
        on(away, document, "pointerdown", out, true)
        on(away, window, "scroll", place, { capture: true, passive: true })
        on(away, window, "resize", place)
        s.wake()
        const n = byKey && [...el.querySelectorAll(NEXT)][0]
        ;(n || el).focus({ preventScroll: true })
        const low = room(btn).b + H.to + 16 - innerHeight
        if (low > 0) scrollBy({ top: low, behavior: calm ? "auto" : "smooth" })
        if (o.onOpen) o.onOpen()
      }
      const shut = (why?: any, back?: any) => {
        if (!open) return
        open = false
        away.forEach((f: any) => f())
        btn.setAttribute("aria-expanded", "false")
        H.to = 0
        s.wake()
        if (back) btn.focus({ preventScroll: true })
        if (o.onClose) o.onClose(why || "")
      }
      on(off, btn, "click", (e: any) => {
        if (open) shut("", true)
        else show(e.detail === 0)
      })
      on(off, el, "click", (e: any) => {
        const b = e.target.closest("[data-close]")
        if (b)
          setTimeout(() => shut(b.dataset.close, true), b.closest(".light-edge") && !calm ? 180 : 0)
      })
      on(off, el, "keydown", (e: any) => {
        if (e.key === "Escape") {
          e.preventDefault()
          e.stopPropagation()
          shut("", true)
        }
      })
      on(off, btn, "keydown", (e: any) => {
        if (e.key === "Escape" && open) {
          e.preventDefault()
          shut()
        } else if (e.key === "ArrowDown" && !open) {
          e.preventDefault()
          show(true)
        }
      })
      on(off, el, "focusout", (e: any) => {
        if (open && e.relatedTarget && !inside(e.relatedTarget)) shut()
      })
      return {
        set(n: any) {
          Object.assign(o, n)
          if ("color" in n) {
            s.paint(n.color)
            if (edge) edge.set({ color: n.color })
          }
          return this
        },
        open: () => show(true),
        close: () => shut("", true),
        get isOpen() {
          return open
        },
        destroy() {
          if (away) away.forEach((f: any) => f())
          off.forEach((f: any) => f())
          gone()
          if (edge) edge.destroy()
          s.destroy()
          tone.stop()
          if (arrow) arrow.remove()
          btn.classList.remove("light-opener")
          el.removeAttribute("popover")
          el.hidden = true
          el.style.cssText = ""
          for (const a of ["data-alone", "aria-haspopup", "aria-expanded", "aria-controls"])
            btn.removeAttribute(a)
        },
      }
    }

    /* ---------- search and choose. a field on a line. what fits hangs from the line, the letters you typed are strong in every name ---------- */
    const bare = (v: any) => v.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(),
      hit = (word: any, name: any) => {
        const w = bare(word)
        if (!w) return null
        for (let i = 0; i < name.length; i++)
          if (bare(name.slice(i)).startsWith(w)) {
            let j = i + 1
            while (j < name.length && bare(name.slice(i, j)).length < w.length) j++
            return [i, j]
          }
        return null
      }
    L.pick = (field: any, o: any = {}) => {
      const off: any = [],
        inp = field.querySelector("input"),
        ROW = 38,
        MOST = o.most || 6,
        name = id(),
        W = {
          none: (v: any) => `Nothing called "${v}"`,
          more: (k: any) => `${k} more, type to find them`,
          ...o.words,
        },
        tone = core.tone(field),
        own: any = []
      let open: any = null,
        ul: any = null,
        found: any = [],
        at = -1,
        typed = false
      field.classList.add("light-pick")
      inp.insertAdjacentHTML("afterend", icon("down"))
      own.push(inp.nextElementSibling)
      if (o.name) {
        const h = make("input")
        h.type = "hidden"
        h.name = o.name
        field.append(h)
        own.push(h)
      }
      const all = () =>
          (typeof o.items === "function" ? o.items() : o.items || []).map((q: any) =>
            typeof q === "object" ? { value: q.label, ...q } : { label: q, value: q },
          ),
        chosen = () => all().find((q: any) => q.value === o.value),
        keep = () => {
          const q = chosen()
          inp.value = q ? q.label : ""
          typed = false
          if (o.name) own[1].value = q ? q.value : ""
        }
      const row = (q: any, i: any, span: any) => {
        const n = make("div"),
          a = make("span")
        if (span) {
          const b = make("b")
          b.textContent = q.label.slice(...span)
          a.append(q.label.slice(0, span[0]), b, q.label.slice(span[1]))
        } else a.textContent = q.label
        n.append(a)
        if (q.note != null) {
          const b = make("small")
          b.textContent = q.note
          n.append(b)
        }
        n.id = name + "-" + i
        n.setAttribute("role", "option")
        const on_ = q.value === o.value
        n.setAttribute("aria-selected", on_)
        if (on_) n.insertAdjacentHTML("beforeend", CHECK)
        return n
      }
      const mark = (i: any, jump?: any, see = true) => {
        if (!found.length) {
          at = -1
          open.band(null)
          inp.removeAttribute("aria-activedescendant")
          return
        }
        at = (i + found.length) % found.length
        const li = ul.children[at]
        if (see) {
          if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop
          if (li.offsetTop + ROW > ul.scrollTop + ul.clientHeight)
            ul.scrollTop = li.offsetTop + ROW - ul.clientHeight
        }
        ;[...ul.children].forEach((n, j) => n.toggleAttribute("data-on", j === at))
        inp.setAttribute("aria-activedescendant", li.id)
        const y = li.offsetTop - ul.scrollTop + ul.offsetTop
        open.band(y, y + ROW, jump)
      }
      // names that begin with the letters first, then the ones that have them inside
      const fill = (jump?: any) => {
          const w = typed ? inp.value.trim() : "",
            list = all()
              .map((q: any) => [q, hit(w, q.label)])
              .filter((q: any) => !w || q[1])
          if (w) list.sort((a: any, b: any) => Math.min(1, a[1][0]) - Math.min(1, b[1][0]))
          found = list.map((q: any) => q[0])
          ul.replaceChildren(...list.map((q: any, i: any) => row(q[0], i, q[1])))
          const n = Math.min(MOST, found.length),
            more = found.length - n
          ul.style.height = n * ROW + "px"
          ul.scrollTop = 0
          tail.textContent = !found.length ? W.none(w) : more ? W.more(more) : ""
          tail.className = found.length ? "light-hang-more" : "light-hang-none"
          size(n * ROW + (!found.length ? 74 : more ? 60 : 36))
          const k = found.findIndex((q: any) => q.value === o.value)
          mark(!w && k >= 0 ? k : 0, jump)
        },
        tail = make("div")
      tail.setAttribute("aria-live", "polite")
      let up = false,
        h = 0
      const size = (n: any) => {
          h = n
          if (open.size) {
            open.size(n)
            open.place()
          }
        },
        shut = (now?: any) => {
          if (!open) return
          open.close(now)
          open = null
          at = -1
          field.removeAttribute("data-open")
          inp.setAttribute("aria-expanded", "false")
          inp.removeAttribute("aria-activedescendant")
          document.removeEventListener("pointerdown", out, true)
        },
        out = (e: any) => {
          if (open && !open.el.contains(e.target) && !field.contains(e.target)) {
            shut()
            keep()
          }
        }
      const show = () => {
        if (open || inp.disabled) return
        const l = room(field),
          w = Math.max(l.w + 44, 240),
          most = MOST * ROW + 60
        up = l.b + most + 8 > innerHeight && l.y - most > 0
        open = hang({
          from: field,
          at: () => {
            const l = room(field)
            return { x: within(rtl(field) ? l.r + 22 - w : l.x - 22, w), y: up ? l.y - h : l.b - 1 }
          },
          w,
          h: 100,
          up,
          foot: up ? l.h : 0,
          color: o.color,
          cls: "light-hang-pick",
        })
        const a = field.getBoundingClientRect(),
          b = inp.getBoundingClientRect()
        open.el.style.setProperty(
          "--n-in",
          Math.round(rtl(field) ? a.right - b.right : b.left - a.left) + 22 + "px",
        )
        ul = make("div", "light-hang-list")
        ul.id = name
        ul.setAttribute("role", "listbox")
        ul.setAttribute(
          "aria-label",
          o.label || (field.querySelector("span") || inp).textContent || inp.placeholder,
        )
        open.inn.append(ul, tail)
        field.dataset.open = ""
        inp.setAttribute("aria-expanded", "true")
        document.addEventListener("pointerdown", out, true)
        ul.addEventListener("pointermove", (e: any) => {
          const i = [...ul.children].indexOf(e.target.closest("[role=option]"))
          if (i >= 0 && i !== at) mark(i, false, false)
        })
        ul.addEventListener("scroll", () => {
          if (at >= 0) mark(at, true, false)
        })
        open.inn.addEventListener("pointerdown", (e: any) => e.preventDefault())
        ul.addEventListener("click", (e: any) => {
          const i = [...ul.children].indexOf(e.target.closest("[role=option]"))
          if (i >= 0) take(i)
        })
        fill(true)
      }
      const take = (i: any) => {
        const q = found[i]
        if (!q) return
        const was = o.value
        o.value = q.value
        shut()
        keep()
        inp.setSelectionRange(inp.value.length, inp.value.length)
        if (o.onChange && was !== q.value) o.onChange(q.value, q)
      }
      inp.setAttribute("role", "combobox")
      inp.setAttribute("aria-expanded", "false")
      inp.setAttribute("aria-controls", name)
      inp.setAttribute("aria-autocomplete", "list")
      inp.autocomplete = "off"
      inp.spellcheck = false
      on(off, field, "click", (e: any) => {
        if (own[0].contains(e.target) && open) {
          e.preventDefault()
          shut()
          keep()
        } else if (!open) {
          show()
          inp.select()
        }
      })
      on(off, inp, "input", () => {
        typed = true
        if (open) fill()
        else {
          show()
        }
      })
      on(off, inp, "keydown", (e: any) => {
        const k = e.key
        if (k === "ArrowDown" || k === "ArrowUp") {
          e.preventDefault()
          if (open) mark(at + (k === "ArrowDown" ? 1 : -1))
          else {
            show()
            inp.select()
          }
        } else if ((k === "PageDown" || k === "PageUp") && open) {
          e.preventDefault()
          mark(cl(at + (k === "PageDown" ? MOST : -MOST), 0, found.length - 1))
        } else if (k === "Enter" && open) {
          e.preventDefault()
          take(at)
        } else if (k === "Escape" && open) {
          e.preventDefault()
          e.stopPropagation()
          shut()
          keep()
          inp.select()
        } else if (k === "Tab" && open) {
          shut()
          keep()
        }
      })
      on(off, inp, "blur", () =>
        setTimeout(() => {
          if (document.hasFocus() && !field.contains(document.activeElement)) {
            shut()
            keep()
          }
        }),
      )
      keep()
      return {
        set(n: any) {
          Object.assign(o, n)
          if (n.words) Object.assign(W, n.words)
          if ("value" in n || "items" in n) {
            keep()
            if (open) fill()
          }
          return this
        },
        open: () => {
          inp.focus()
          show()
        },
        close: () => {
          shut()
          keep()
        },
        get value() {
          return o.value
        },
        destroy() {
          shut(true)
          tone.stop()
          off.forEach((f: any) => f())
          own.forEach((n: any) => n.remove())
          field.classList.remove("light-pick")
          for (const a of ["role", "aria-expanded", "aria-controls", "aria-autocomplete"])
            inp.removeAttribute(a)
        },
      }
    }

    /* ---------- side panel. the two lines of a row part, one goes up and one goes down, and the room between them is the panel ---------- */
    L.side = (el: any, o: any = {}) => {
      const T: any = o.table
      if (T) {
        o.beside = o.beside || T.el
        T.el.toggleAttribute("data-side", true)
      }
      const off: any = [],
        REACH = 110,
        FLOOR = 24,
        FAR = 110,
        K = spring(0, 190, 1),
        A = spring(0, 320),
        B = spring(0, 320),
        foot = el.querySelector(".light-edge"),
        own: any = []
      let open: any = false,
        from: any = null,
        line = false,
        wide = false,
        push = 0,
        edge: any = null,
        gap = 0,
        base: any = null,
        done = false
      el.classList.add("light-side")
      el.hidden = true
      el.tabIndex = -1
      el.id = el.id || id()
      let x_ = el.querySelector(":scope > [data-close]")
      if (!x_) {
        x_ = make("button", "light-side-shut", CROSS)
        x_.type = "button"
        x_.dataset.close = ""
        x_.setAttribute("aria-label", (o.words && o.words.close) || "Close")
        el.prepend(x_)
        own.push(x_)
      }
      const X = 0.6,
        along = (y: any, d: any, n: any) => (v: any) => {
          const p = [
            [0, v, n],
            [0.25, v, 0.62 * n],
            [0.6, v, 0.16 * n],
            [1, v, 0],
          ]
          return (x: any) => ramp(x, [0, y], [0, y + FAR * d], p)
        },
        bend = (y: any, d: any, R: any) => {
          const p = new Path2D()
          p.moveTo(-60, y)
          p.lineTo(-R, y)
          if (R > 0.5) p.arcTo(X, y, X, y + 60 * d, R)
          p.lineTo(X, y + FAR * d)
          return p
        }
      // how far it has grown out of its row or its line, in the window
      const grown = (H: any) => {
        const k = cl(K.v, 0, 1),
          y = scrollY
        return [k, line ? 0 : mix(A.v - y, -30, k), mix(line ? 1 : B.v - y, H + 30, k)]
      }
      const round = (y0: any, y1: any, a: any, b: any) => [
        Math.min(18, Math.max(0, Math.min(y1 - y0, a - y0)) / 2),
        Math.min(FLOOR, Math.max(0, Math.min(y1 - y0, y1 - b)) / 2),
      ]
      // the panel: a sheet, one straight wall down to the bottom of the window, and its last line. nothing here depends on where the page is scrolled
      const s = surface(
        el,
        (x: any, W: any, H: any, t: any) => {
          const [k, y0, y1] = grown(H),
            full = wide,
            fl = H - gap - 0.6
          if (o.beside && push) o.beside.style.marginInlineEnd = (push * k).toFixed(1) + "px"
          if (!open && k < 0.007) {
            K.jump(0)
            gone()
            return
          }
          el.style.clipPath =
            k > 0.995
              ? ""
              : `inset(${Math.max(0, y0 - 1).toFixed(1)}px ${s.flip ? -REACH : 0}px ${Math.max(0, H - y1 - 1).toFixed(1)}px ${s.flip ? 0 : -REACH}px)`
          if (foot) foot.style.opacity = k > 0.995 ? "" : cl((y1 - fl + 40) / 70).toFixed(2)
          const end = full ? Math.min(fl, y1) : y1,
            [q, r1] = round(y0, end, line ? 1e4 : A.v - scrollY, line ? -1e4 : B.v - scrollY),
            r = full && !foot ? 0 : full ? Math.min(FLOOR, Math.max(0, end - y0) / 2) : r1,
            L0 = Math.min(18, end / 2),
            body = new Path2D()
          body.moveTo(W + 2, y0)
          if (line) {
            body.lineTo(full ? 0 : -L0, 0)
            if (!full) body.arcTo(X, 0, X, end, L0)
          } else body.arcTo(-0.3, y0, -0.3, end, full ? 0 : q)
          const X0 = line ? X : -0.3
          body.lineTo(X0, end - r)
          body.arcTo(X0, end, 60, end, r)
          body.lineTo(W + 2, end)
          body.closePath()
          if (full) {
            x.fillStyle = c(t.page)
            x.fillRect(0, Math.max(0, y0), W + 2, H - Math.max(0, y0))
          }
          x.fillStyle = c(t.sheet)
          x.fill(body)
          if (line && !full) x.fillRect(-L0 * 0.72, -1, W + 40, 1.8)
          if (line && !full)
            hug(
              x,
              body,
              [[bend(0.6, 1, L0), (v: any) => along(0.6, 1, cl(end / 60))(v)(x)]],
              16,
              t,
              [0, 0],
              [-20, 0, 20, FAR + 2],
            )
          if (full) {
            x.fillStyle = c(t.line)
            if (y0 > 0) x.fillRect(0, y0, W, 1.2)
            if (y1 < H) x.fillRect(0, y1 - 1.2, W, 1.2)
            if (line) x.fillRect(0, 0, W, 1.2)
          } else {
            const wall = new Path2D(),
              run = 70 + 420 * Math.sin(Math.PI * k),
              go = line ? 1 : cl(4 * Math.sin(Math.PI * k)),
              a = line ? 0 : cl(A.v - scrollY, y0, y1),
              b = line ? 0 : cl(B.v - scrollY, y0, y1)
            if (line) {
              wall.moveTo(-REACH, 0.6)
              wall.arcTo(X, 0.6, X, end, L0)
            } else {
              wall.moveTo(W + 2, y0 + 0.6)
              wall.arcTo(X, y0 + 0.6, X, end, q)
            }
            wall.lineTo(X, end - r)
            wall.arcTo(X, end, 60, end, r)
            wall.lineTo(W + 2, end)
            const top = a - run,
              all = b + run - top,
              at = (v: any) => (v - top) / all,
              near = tint(t.line, t.body, 0.8 * go),
              hot = tint(t.line, t.body, go)
            stroke(
              x,
              wall,
              ramp(
                x,
                [0, top],
                [0, top + all],
                [
                  [0, t.line],
                  [at(a - run * 0.25), near],
                  [at(a), hot],
                  [at(b), hot],
                  [at(b + run * 0.25), near],
                  [1, t.line],
                ],
              ),
              1.3,
            )
            // on the side of the page the lit line melts into the line it comes from
            if (line) {
              x.save()
              x.globalCompositeOperation = "destination-out"
              const m = x.createLinearGradient(-REACH, 0, -24, 0)
              m.addColorStop(0, "#000")
              m.addColorStop(1, "rgba(0,0,0,0)")
              x.fillStyle = m
              x.fillRect(-REACH - 2, -4, REACH - 22, H + 8)
              x.restore()
            }
          }
          const bs =
            foot && y1 >= fl ? [...foot.querySelectorAll("button,a")].map((n) => s.at(n)) : []
          if (bs.length) {
            const e = Math.max(...bs.map((n) => n.x + n.w)) + 6,
              hi = new Path2D()
            hi.moveTo(e, fl)
            hi.lineTo(W + 2, fl)
            stroke(
              x,
              hi,
              ramp(
                x,
                [e, 0],
                [W, 0],
                [
                  [0, t.line, 0],
                  [0.4, t.line],
                  [1, t.line],
                ],
              ),
              1.2,
            )
          }
          if (k > 0.999 && !done && open) {
            done = true
            aim(true, true)
          }
          m.draw()
        },
        { out: rtl(el) ? [2, REACH, 2, 2] : [2, 2, 2, REACH], color: o.color, mirror: true },
      )
      s.springs = [K, A, B]
      // the mouth: where the row opens into the wall. it lies on the page, not on the panel, so it scrolls with its row and can never come after it
      const mouth = make("div", "light-side-mouth")
      mouth.setAttribute("aria-hidden", "true")
      mouth.hidden = true
      let my = 0
      const m = surface(
        mouth,
        (x: any, W: any, H: any, t: any) => {
          if (mouth.hidden) return
          const [k, v0, v1] = grown(innerHeight),
            rest = k > 0.995,
            y = scrollY - my,
            y0 = rest ? -1e4 : v0 + y,
            y1 = rest ? 1e4 : v1 + y,
            a = A.v - my,
            b = B.v - my,
            R0 = Math.min(18, Math.max(0, a - y0) / 2),
            R1 = Math.min(18, Math.max(0, y1 - b) / 2),
            [q, r] = round(y0, y1, a, b),
            arms = new Path2D(),
            D = W + 20
          x.save()
          x.beginPath()
          x.rect(-20, y0, D, y1 - y0)
          x.clip()
          if (rest) arms.rect(-0.3, -2, W, H + 4)
          else {
            arms.moveTo(W, y0)
            arms.lineTo(W, y1)
            arms.lineTo(r, y1)
            arms.arcTo(-0.3, y1, -0.3, y0, r)
            arms.lineTo(-0.3, y0 + q)
            arms.arcTo(-0.3, y0, W, y0, q)
            arms.closePath()
          }
          arms.rect(-2, a, 5, b - a)
          if (R0 > 0.5) {
            arms.moveTo(-R0, a)
            arms.arcTo(X, a, X, a - 40, R0)
            arms.lineTo(X, a + 1.6)
            arms.lineTo(-R0 * 0.7, a + 1.6)
            arms.closePath()
          }
          if (R1 > 0.5) {
            arms.moveTo(-R1 * 0.7, b - 1.6)
            arms.lineTo(X, b - 1.6)
            arms.lineTo(X, b + R1)
            arms.arcTo(X, b, -40, b, R1)
            arms.closePath()
          }
          x.save()
          x.clip(arms)
          x.fillStyle = c(t.sheet)
          x.fillRect(-20, a - R0, 23, b - a + R0 + R1)
          x.restore()
          hug(
            x,
            arms,
            [
              [bend(b, 1, R1), (v: any) => along(b, 1, 1)(v)(x)],
              [bend(a, -1, R0), (v: any) => along(a, -1, 1)(v)(x)],
            ],
            16,
            t,
            [0, B.to - my],
            [-20, a - FAR - 2, 20, b + FAR + 2],
          )
          x.beginPath()
          x.rect(-20, y0 + q, D, Math.max(0, y1 - r - y0 - q))
          x.clip()
          for (const [Y, d, R] of [
            [a, -1, R0],
            [b, 1, R1],
          ]) {
            const p = new Path2D()
            p.moveTo(-20, Y)
            p.lineTo(-R, Y)
            if (R > 0.5) p.arcTo(X, Y, X, Y + 60 * d, R)
            p.lineTo(X, Y + 70 * d)
            stroke(
              x,
              p,
              ramp(
                x,
                [-20, Y],
                [25, Y + 45 * d],
                [
                  [0, t.body, 0],
                  [0.16, t.body],
                  [0.42, t.body, 0.9],
                  [1, t.body, 0],
                ],
              ),
              1.3,
            )
          }
          x.restore()
        },
        { out: rtl(el) ? [0, 20, 0, 0] : [0, 0, 0, 20], from: el, color: o.color, mirror: true },
      )
      const page = () => document.documentElement.clientWidth,
        spot = () => {
          if (!from || !from.isConnected) return null
          const l = room(from.closest("[data-line]") || from)
          return [l.y, l.b]
        }
      // where the wall stands: at the end of the rows when there is room beside them, or the rows make room
      const place = () => {
        const w = page(),
          min = o.width || 420
        let W = Math.min(min, w)
        push = 0
        if (o.beside) {
          const m = o.beside.style.marginInlineEnd
          o.beside.style.marginInlineEnd = base
          const r = room(o.beside),
            end = rtl(el) ? r.x : w - r.r,
            had = parseFloat(getComputedStyle(o.beside).marginInlineEnd) || 0
          o.beside.style.marginInlineEnd = m
          if (w - W - (w - r.w - end) > 420) {
            if (end >= min) W = end
            else push = min - end + had
          }
        }
        wide = W > w - 90
        if (wide) W = w
        el.style.width = W + "px"
        el.toggleAttribute("data-full", wide)
        gap = wide && !foot ? 0 : parseFloat(getComputedStyle(el).getPropertyValue("--floor")) || 0
      }
      // the piece of the page the mouth is drawn on: around the rows it moves between. a box that scrolls by itself cuts it off at its edges
      let boxes: any = []
      const cover = (lo: any, hi: any) => {
        mouth.hidden = true
        const end = document.documentElement.scrollHeight
        mouth.hidden = line || wide
        if (mouth.hidden) return
        mouth.dir = rtl(el) ? "rtl" : "ltr"
        mouth.style.left = mouth.style.top = "0px"
        const o_ = room(mouth),
          e = room(el),
          grid = room(T ? T.el : from).y + scrollY,
          top = grid + Math.ceil(Math.max(0, lo - FAR - 4) - grid),
          low = Math.min(end, hi + FAR + 4)
        my = top
        mouth.style.left = (rtl(el) ? e.r - 20 : e.x) - o_.x + "px"
        mouth.style.top = top - scrollY - o_.y + "px"
        mouth.style.height = Math.max(0, low - top) + "px"
        if (boxes.length) {
          const y0 = Math.max(...boxes.map((n: any) => room(n).y)) + scrollY,
            y1 = Math.min(...boxes.map((n: any) => room(n).b)) + scrollY
          mouth.style.clipPath = `inset(${Math.max(0, y0 - top)}px -20px ${Math.max(0, low - y1)}px -20px)`
        } else mouth.style.clipPath = ""
      }
      const aim = (jump?: any, quiet?: any) => {
          place()
          const y = spot()
          if (line) el.style.top = Math.max(0, y ? y[1] - 1 : 0) + "px"
          else {
            el.style.top = "0px"
            if (y) {
              const a = y[0] + scrollY,
                b = y[1] + scrollY
              if (Math.abs(a - A.to) > 3e3) jump = true
              if (jump) {
                A.jump(a)
                B.jump(b)
              } else {
                const dn = a > A.to
                A.s = dn ? 190 : 420
                B.s = dn ? 420 : 190
                A.to = a
                B.to = b
              }
              cover(Math.min(A.v, a), Math.max(B.v, b))
            }
          }
          if (quiet) m.draw()
          else s.wake()
        },
        gone = () => {
          if (T && !el.hidden) T.set({ pick: null })
          /* the row keeps its light until the panel is back in it */ el.hidden =
            mouth.hidden = true
          mouth.remove()
          el.style.clipPath = ""
          if (o.beside) o.beside.style.marginInlineEnd = base
        }
      // the page itself carries the mouth along. only a line, or rows in a box that scrolls by itself, have to be followed
      const scroll = (e: any) => {
          if (!el.contains(e.target) && (line || e.target !== document)) aim(true)
        },
        frames = (n: any) => {
          const l = []
          for (
            let q = n.parentElement;
            q && q !== document.body && q !== document.documentElement;
            q = q.parentElement
          )
            if (getComputedStyle(q).overflowY !== "visible") l.push(q)
          return l
        }
      let away: any = []
      const show = (who: any, opt: any = {}) => {
        const was = open,
          same = who === from
        if (who) from = who
        line = !!from && from.matches("button,a") && !from.closest("tr,[role=row],li")
        open = true
        el.hidden = false
        if (!mouth.isConnected) document.body.append(mouth)
        if (!was) {
          done = false
          boxes = line || !from ? [] : frames(from)
          if (!K.v && o.beside) base = o.beside.style.marginInlineEnd
          if (foot && !edge && !foot.classList.contains("light-wave"))
            edge = L.wave.edge(foot, o.color ? { color: o.color } : {})
          aim(true)
          K.to = 1
          on(away, window, "scroll", scroll, { capture: true, passive: true })
          on(away, window, "resize", () => aim(true))
          on(away, document, "keydown", key)
          const ro = new ResizeObserver(() => {
            if (K.v > 0.999 && A.v === A.to && B.v === B.to) aim(true, !line)
          })
          ro.observe(document.body)
          away.push(() => ro.disconnect())
          if (line) from.setAttribute("aria-expanded", "true")
          const y = spot(),
            low = y && !line ? y[1] + 20 - innerHeight : 0
          if (low > 0) scrollBy({ top: low, behavior: calm ? "auto" : "smooth" })
          if (wide) {
            el.setAttribute("role", "dialog")
            el.setAttribute("aria-modal", "true")
          }
          if (opt.focus || wide || line) el.focus({ preventScroll: true })
        } else if (!same) {
          aim()
          const n = el.querySelector(".light-side-in")
          if (n) n.scrollTop = 0
        }
        s.wake()
      }
      const shut = () => {
        if (!open) return
        const inside = el.contains(document.activeElement)
        open = false
        away.forEach((f: any) => f())
        away = []
        if (A.v === A.to && B.v === B.to) aim(true)
        K.to = 0
        el.removeAttribute("role")
        el.removeAttribute("aria-modal")
        if (line) from.setAttribute("aria-expanded", "false")
        s.wake()
        if (inside && from && from.isConnected) from.focus({ preventScroll: true })
        if (o.onClose) o.onClose()
      }
      const key = (e: any) => {
        if (e.defaultPrevented) return
        if (e.key === "Escape") {
          const a = document.activeElement
          if (a === document.body || el.contains(a) || (from && from.contains(a))) {
            e.preventDefault()
            shut()
          }
        } else if (e.key === "Tab" && wide) {
          const l = [...el.querySelectorAll(NEXT)],
            a = document.activeElement,
            i = l.indexOf(a)
          if (!e.shiftKey && i === l.length - 1) {
            e.preventDefault()
            l[0].focus()
          } else if (e.shiftKey && i <= 0) {
            e.preventDefault()
            l[l.length - 1].focus()
          }
        }
      }
      // the rows of a table open it by themselves: click or Enter. up and down go through the rows while it is open
      if (T) {
        const go = (r: any, focus?: any) => {
          if (!r || !r.isConnected) return
          if (o.onOpen) o.onOpen(T.picked, r)
          show(r, { focus })
        }
        on(off, T.el, "click", (e: any) => {
          const r = e.target.closest("tbody tr")
          if (!r || e.target.closest("a,button,input,label,select,textarea,.light-tick")) return
          if (open && r === from) shut()
          else go(r)
        })
        on(off, T.el, "keydown", (e: any) => {
          if (!e.target.matches("tbody tr")) return
          if (e.key === "Enter") go(e.target, true)
          else if (open && (e.key === "ArrowDown" || e.key === "ArrowUp"))
            /* the table moves the keyboard first */ setTimeout(() => {
              const a = document.activeElement
              if (open && a && a !== from && T.el.contains(a) && a.matches("tbody tr")) go(a)
            })
        })
      }
      on(off, el, "click", (e: any) => {
        const b = e.target.closest("[data-close]")
        if (b) setTimeout(shut, b.closest(".light-edge") && !calm ? 180 : 0)
      })
      return {
        set(n: any) {
          Object.assign(o, n)
          if ("color" in n) {
            s.paint(n.color)
            m.paint(n.color)
            if (edge) edge.set({ color: n.color })
          }
          return this
        },
        open: show,
        close: shut,
        get isOpen() {
          return open
        },
        destroy() {
          away.forEach((f: any) => f())
          off.forEach((f: any) => f())
          if (edge) edge.destroy()
          if (o.beside && base != null) o.beside.style.marginInlineEnd = base
          s.destroy()
          m.destroy()
          mouth.remove()
          own.forEach((n: any) => n.remove())
          el.hidden = true
          el.style.cssText = ""
          if (foot) foot.style.opacity = ""
          el.classList.remove("light-side")
          if (T) T.el.removeAttribute("data-side")
        },
      }
    }
  }
  return root.Light
}
