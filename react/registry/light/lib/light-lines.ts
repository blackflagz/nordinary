// Nordinary, MIT licence, (c) 2026 Hamza Atabrour
// The everyday parts that are one thin line: tick box, menu, small hint, search, page numbers, table. No dependencies. They draw only while something moves.

import { lightCore } from "@/registry/light/lib/light-engine"

/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const */
export type LineKind = "check" | "menu" | "hints" | "search" | "pages" | "table"
export type LineHandle = {
  set: (options: Record<string, unknown>, jump?: boolean) => LineHandle
  sync?: () => void
  /** Table: puts the keyboard on this row and chooses it. */
  focusRow?: (index: number) => void
  destroy: () => void
}

let made: any = null
/** The engine with these parts in it, for pieces that live in their own file. Only in the browser. */
export function linesCore(): any {
  return (made ??= start())
}

/** Puts one of the parts on an element. Call it in the browser, after the element is on the page. */
export function createLine(
  kind: LineKind,
  element: HTMLElement | Document,
  options: Record<string, unknown> = {},
): LineHandle {
  return linesCore()[kind](element, options)
}

/** Which page numbers are shown, counted from 0. -1 is a gap. */
export function lightPageList(count: number, page: number): number[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i)
  if (page < 4) return [0, 1, 2, 3, 4, -1, count - 1]
  if (page > count - 5) return [0, -1, count - 5, count - 4, count - 3, count - 2, count - 1]
  return [0, -1, page - 1, page, page + 1, -1, count - 1]
}

function start() {
  const root: any = { Light: lightCore() }
  {
    const L = root.Light,
      core = L.core,
      calm = L.calm,
      on: any = (off: any, el: any, t: any, f: any, o: any) => {
        el.addEventListener(t, f, o)
        off.push(() => el.removeEventListener(t, f, o))
      },
      make = (tag: any, cls = "", html = "") => {
        const n = document.createElement(tag)
        n.className = cls
        n.innerHTML = html
        return n
      }
    const by = (map: any, key: any) => map[key],
      cl = (x: any, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
      mix = (a: any, b: any, t: any) => a + (b - a) * t,
      SHAPES: any = {
        search: "M8.4 16.7a6.6 6.6 0 1 1 6.6-1.6l5.4 5.3",
        down: "M5.8 9l6.2 6.2L18.2 9",
        left: "M15 5.8 8.8 12l6.2 6.2",
        right: "M9 5.8l6.2 6.2L9 18.2",
      },
      icon = (name: any) =>
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SHAPES[name]}"/></svg>`,
      touch = matchMedia("(hover:none)").matches,
      rtl = (el: any) => getComputedStyle(el).direction === "rtl"
    const spring = (v: any, s = 260, z = 0.92) => ({
      v,
      to: v,
      u: 0,
      s,
      go(dt: any, still: any) {
        if (this.v === this.to && !this.u) return false
        if (still) {
          this.jump(this.to)
          return true
        }
        const n = Math.max(2, Math.ceil(dt / 0.008)),
          h = dt / n
        for (let i = 0; i < n; i++) {
          this.u += ((this.to - this.v) * this.s - this.u * 2 * Math.sqrt(this.s) * z) * h
          this.v += this.u * h
        }
        if (
          Math.abs(this.to - this.v) < 0.002 * Math.max(1, Math.abs(this.to) * 0.02) &&
          Math.abs(this.u) < 0.05
        )
          this.jump(this.to)
        return true
      },
      jump(v: any) {
        this.v = this.to = v
        this.u = 0
      },
    })
    let count = 0
    const id = () => "light-n" + ++count

    /* ---------- color: silver on black, graphite on white. the light is the library's own, in any color ---------- */
    const DARK = {
        w: 0,
        word: [244, 245, 246],
        soft: [154, 158, 164],
        hair: [47, 50, 54],
        line: [104, 109, 116],
        rest: [214, 218, 223],
        rise: [44, 47, 52],
      },
      BRIGHT = {
        w: 1,
        word: [12, 14, 18],
        soft: [98, 104, 112],
        hair: [214, 217, 222],
        line: [150, 156, 164],
        rest: [40, 44, 51],
        rise: [226, 229, 234],
      }
    const n255 = (a: any) => a.map((v: any) => v * 255),
      c = (v: any, a = 1) => `rgba(${v.map(Math.round)},${a})`
    const tones = (ground: any, color: any) => {
      const w = core.bright(ground),
        s: any = core.suit(color || "ice", ground),
        page: any = n255(ground)
      return {
        ...(w ? BRIGHT : DARK),
        page,
        sheet: page.map((v: any, i: any) => cl(v + (w ? [-12, -10, -7] : [8, 10, 13])[i], 0, 255)),
        body: n255(s.fill),
        hot: n255(s.hot),
        deep: n255(s.deep),
        ink: s.ink === "#fff" ? [255, 255, 255] : [5, 5, 5],
      }
    }

    /* ---------- one clock. it runs only while something moves ---------- */
    const live = new Set<any>(),
      all = new Set<any>()
    let last = 0,
      asked = 0,
      dpr = window.devicePixelRatio
    const beat = (t: any) => {
        asked = 0
        const dt = Math.min(0.05, (t - last) / 1000 || 0.016)
        last = t
        for (const p of [...live]) if (!p.tick(dt)) live.delete(p)
        if (live.size) asked = requestAnimationFrame(beat)
      },
      wake = (p: any) => {
        live.add(p)
        if (!asked) {
          last = performance.now()
          asked = requestAnimationFrame(beat)
        }
      }
    const again = () => {
      for (const p of all) {
        p.t = null
        if (p.again) p.again()
        p.draw()
      }
    }
    let eyes = false
    const watch = () => {
      if (eyes) return
      eyes = true
      if (document.fonts) document.fonts.ready.then(again)
      core.turned(() => requestAnimationFrame(again))
      addEventListener("resize", () => {
        if (devicePixelRatio !== dpr) {
          dpr = devicePixelRatio
          again()
        }
      })
    }
    // a picture behind an element. out = how far it reaches past it: top, right, bottom, left. mirror: from right to left the whole drawing is turned once, so every part is written for left to right only
    const surface = (
      el: any,
      draw: any,
      { out = [0, 0, 0, 0], from = el, color, mirror }: any = {},
    ) => {
      watch()
      const cv = make("canvas", "light-draw")
      cv.setAttribute("aria-hidden", "true")
      el.prepend(cv)
      const x = core.flat2d(cv),
        s: any = {
          cv,
          x,
          color,
          W: 0,
          H: 0,
          flip: false,
          still: calm || !!from.closest('[data-light-motion="off"]'),
          t: null,
          springs: [],
          again: null,
          near: true,
          stale: false,
          tick(dt: any) {
            let go = false
            for (const q of s.springs) go = q.go(dt, s.still) || go
            s.draw()
            return go
          },
          draw() {
            const W: any = el.clientWidth,
              H = el.clientHeight,
              d = Math.min(3, devicePixelRatio || 1),
              w = Math.round((W + out[1] + out[3]) * d),
              h = Math.round((H + out[0] + out[2]) * d)
            if (!w || !h || !el.isConnected) return
            const room = `left:${-out[3]}px;top:${-out[0]}px;width:${w / d}px;height:${h / d}px`
            if (s.room !== room) cv.style.cssText = s.room = room
            if (!s.t) {
              s.t = tones(core.ground(from), s.color)
              s.flip = !!mirror && rtl(el)
            }
            Object.assign(s, { W, H, d })
            if (!s.near) {
              /* far down the page: everything is measured, only the painting waits */ s.stale = true
              return
            }
            s.stale = false
            if (cv.width !== w || cv.height !== h) {
              cv.width = w
              cv.height = h
            }
            x.setTransform(1, 0, 0, 1, 0, 0)
            x.clearRect(0, 0, w, h)
            x.setTransform(d, 0, 0, d, out[3] * d, out[0] * d)
            if (s.flip) {
              x.translate(W, 0)
              x.scale(-1, 1)
            }
            draw(x, W, H, s.t, s)
          },
          // where a thing begins, counted from the side the reading starts
          at(n: any) {
            const a = el.getBoundingClientRect(),
              b = n.getBoundingClientRect(),
              z = core.zoomed(el, a)
            return {
              x: (s.flip ? a.right - b.right : b.left - a.left) / z - (s.flip ? 0 : el.clientLeft),
              y: (b.top - a.top) / z,
              w: b.width / z,
              h: b.height / z,
            }
          },
          wake() {
            if (!live.has(s)) s.t = null
            wake(s)
          },
          paint(v: any) {
            s.color = v
            s.t = null
            s.draw()
          },
          destroy() {
            ro.disconnect()
            see.disconnect()
            tone.stop()
            all.delete(s)
            live.delete(s)
            cv.remove()
          },
        }
      const ro = new ResizeObserver(() => {
          if (s.again) s.again()
          s.draw()
        }),
        tone = core.tone(el, from, () => {
          s.t = null
          s.draw()
        }),
        see = new IntersectionObserver(
          (e) => {
            s.near = e[e.length - 1].isIntersecting
            if (s.near && s.stale) s.draw()
          },
          { rootMargin: "400px" },
        )
      /* far from the window nothing is drawn. it is ready long before it is seen */ {
        const r = el.getBoundingClientRect()
        s.near = r.top < innerHeight + 400 && r.bottom > -400
      }
      see.observe(el)
      ro.observe(el)
      all.add(s)
      return s
    }

    /* ---------- light: soft round dots that melt where the light is strong. paint(ctx) lays the light, it is printed as dots ---------- */
    const tiles: any = {},
      tile = (n: any) => {
        if (tiles[n]) return tiles[n]
        const t: any = document.createElement("canvas"),
          x = core.flat2d(t),
          im = x.createImageData(n, n)
        t.width = t.height = n
        for (let y = 0; y < n; y++)
          for (let i = 0; i < n; i++) {
            let g = 0
            for (const [a, b] of [
              [0, 0],
              [1, 0],
              [0, 1],
              [1, 1],
              [0.5, 0.5],
            ]) {
              const u = (i + 0.5) / n - a,
                v = (y + 0.5) / n - b
              g += Math.exp(-(u * u + v * v) / 0.036)
            }
            im.data.set([255, 255, 255, 255 * Math.min(1, 0.1 + 0.9 * g)], (y * n + i) * 4)
          }
        x.putImageData(im, 0, 0)
        return (tiles[n] = t)
      }
    let pad: any = null
    const print = (x: any, clip: any, paint: any, at?: any, area?: any) => {
      const cv = x.canvas,
        m = x.getTransform()
      pad = pad || document.createElement("canvas")
      if (pad.width < cv.width || pad.height < cv.height) {
        pad.width = Math.max(pad.width, cv.width)
        pad.height = Math.max(pad.height, cv.height)
      }
      let X = 0,
        Y = 0,
        W: any = cv.width,
        H = cv.height
      if (area) {
        const u = [m.a * area[0] + m.e, m.a * area[2] + m.e].sort((a, b) => a - b),
          v = [m.d * area[1] + m.f, m.d * area[3] + m.f]
        X = Math.max(0, Math.floor(u[0]))
        Y = Math.max(0, Math.floor(v[0]))
        W = Math.min(cv.width, Math.ceil(u[1])) - X
        H = Math.min(cv.height, Math.ceil(v[1])) - Y
        if (W < 1 || H < 1) return
      }
      const o: any = core.flat2d(pad)
      o.setTransform(1, 0, 0, 1, 0, 0)
      o.globalCompositeOperation = "source-over"
      o.clearRect(X, Y, W, H)
      o.setTransform(m)
      o.save()
      if (clip) o.clip(clip)
      paint(o)
      o.restore()
      o.setTransform(1, 0, 0, 1, 0, 0)
      o.globalCompositeOperation = "destination-in"
      const dots = o.createPattern(tile(Math.max(4, Math.round(4.5 * Math.abs(m.a)))), "repeat")
      if (at) dots.setTransform(new DOMMatrix([1, 0, 0, 1, m.a * at[0] + m.e, m.d * at[1] + m.f]))
      o.fillStyle = dots
      o.fillRect(X, Y, W, H)
      x.save()
      x.setTransform(1, 0, 0, 1, 0, 0)
      x.drawImage(pad, X, Y, W, H, X, Y, W, H)
      x.restore()
    }
    const ramp = (x: any, a: any, b: any, stops: any) => {
      const g = x.createLinearGradient(a[0], a[1], b[0], b[1])
      for (const [t, v, k = 1] of stops) g.addColorStop(cl(t), c(v, k))
      return g
    }

    /* ---------- the joint. straight cuts and true circles only ---------- */
    // a line at y that opens between a and b: down (h > 0) or up (h < 0). R = the soft joint with the line, r = the inner corner, s = how far the sides lean
    const bay = (p: any, a: any, b: any, y: any, h: any, R = 14, r = 9, s = 4) => {
      const k: any = Math.abs(h)
      if (k < 0.4) return
      const q = Math.min(R, k * 0.5),
        e = Math.min(r, k * 0.5, (b - a) * 0.4)
      s *= Math.min(1, k / 30)
      p.lineTo(a - q - 8, y)
      p.arcTo(a, y, a + s, y + h, q)
      p.arcTo(a + s, y + h, b - s, y + h, e)
      p.arcTo(b - s, y + h, b, y, e)
      p.arcTo(b, y, b + q + 40, y, q)
    }
    // a tab stands on a line, always. where something opens right under a tab the line goes on across the top of it. g = [from, to] of the tab, l and r = the two shoulders of the opening. 0 = far away, 1 = the line is whole
    const under = (g: any, l: any, r: any, foot = 30) =>
      g ? 1 - cl(Math.max(g[0] - foot - r, l - g[1] - foot) / 36) : 0
    // where two lines cross the corner fills a little, like ink in a seam. arms = which sides are there: up right down left
    const web = (x: any, X: any, Y: any, r: any, v: any, arms = [1, 1, 1, 1]) => {
      const p = new Path2D(),
        k: any = 0.5
      for (const [sx, sy, i, j] of [
        [1, -1, 0, 1],
        [1, 1, 2, 1],
        [-1, 1, 2, 3],
        [-1, -1, 0, 3],
      ]) {
        if (!arms[i] || !arms[j]) continue
        p.moveTo(X, Y)
        p.lineTo(X, Y + sy * r)
        p.lineTo(X + sx * k, Y + sy * r)
        p.arcTo(X + sx * k, Y + sy * k, X + sx * r, Y + sy * k, r - k)
        p.lineTo(X + sx * r, Y)
        p.closePath()
      }
      x.fillStyle = v
      x.fill(p)
    }
    const stroke = (x: any, p: any, v: any, w = 1.2) => {
      x.strokeStyle = v
      x.lineWidth = w
      x.lineJoin = "round"
      x.stroke(p)
    }
    // the line under a word swells: this is the one you sort by, or the one you are on by keyboard
    // light that lies along a bent line: the same depth everywhere, strongest on the line. along(color, strength) gives how strong it is on the way
    const hug = (x: any, clip: any, ways: any, depth: any, t: any, at: any, area: any) =>
      print(
        x,
        clip,
        (q: any) => {
          const n = 8,
            f = (i: any) => 0.9 * Math.pow(1 - (i - 1) / n, 1.7)
          q.lineJoin = "round"
          for (const [path, along] of ways) {
            let had = 0
            for (let i = n; i > 0; i--) {
              const want = f(i),
                k: any = Math.min(1, want * 1.5)
              q.globalAlpha = (want - had) / (1 - had)
              had = want
              q.strokeStyle = along(t.deep.map((v: any, j: any) => v + (t.body[j] - v) * k))
              q.lineWidth = (2 * depth * i) / n
              q.stroke(path)
            }
          }
        },
        at,
        area,
      )
    const swell = (x: any, l: any, r: any, y: any, v: any) => {
      const p = new Path2D()
      p.moveTo(l - 14, y + 0.5)
      p.lineTo(l - 14, y - 0.5)
      bay(p, l, r, y - 0.5, -3.6, 1.8, 1.8, 1)
      p.lineTo(r + 14, y - 0.5)
      p.lineTo(r + 14, y + 0.5)
      p.closePath()
      x.fillStyle = v
      x.fill(p)
    }
    // by keyboard: the chosen one shows its own outline, any other gets a thick line under its word
    const foot = (el: any, x: any, y: any, t: any, shape: any) => {
      const b = el.querySelector("button:focus-visible")
      if (!b) return
      if (b.matches("[aria-current],[aria-checked=true]")) stroke(x, shape, c(t.word), 3)
      else swell(x, b.offsetLeft + 6, b.offsetLeft + b.offsetWidth - 6, y + 0.1, c(t.word))
    }

    /* ---------- a tick box that rises from the line under it ---------- */
    const BOX = [21, 21]
    // X = left foot, Y = the line. on 0..1. dash = some, but not all. near = the mouse is over it, rest = how high it stands by itself
    const box = (
      x: any,
      t: any,
      X: any,
      y: any,
      { on = 0, dash = false, near = 0, rest = 0, off = false, focus = false, flip = false },
    ) => {
      const [w, full] = BOX,
        h = mix(mix(4.5, full, cl(Math.max(near, rest))), full, cl(on)),
        p = new Path2D()
      p.moveTo(X - 14, y)
      bay(p, X, X + w, y, -h, 5, 5.5, 1.5)
      p.lineTo(X + w + 14, y)
      const f = new Path2D(p)
      f.closePath()
      x.save()
      x.globalAlpha = off ? 0.4 : 1
      if (off) {
        x.fillStyle = c(t.hair, 0.7)
        x.fill(f)
      } else if (on > 0.01) {
        x.globalAlpha = on
        x.fillStyle = ramp(
          x,
          [0, y - h],
          [0, y],
          [
            [0, t.body],
            [0.55, t.body],
            [1, t.hot],
          ],
        )
        x.fill(f)
        x.globalAlpha = 1
      } else if (near) {
        x.fillStyle = c(t.line, 0.22 * cl(near))
        x.fill(f)
      }
      const hue =
          on > 0.5 && !off
            ? t.body
            : near && !off
              ? t.line.map((v: any, i: any) => mix(v, t.word[i], cl(near) * 0.6))
              : t.line,
        z = 14 / (w + 28)
      stroke(
        x,
        p,
        ramp(
          x,
          [X - 14, 0],
          [X + w + 14, 0],
          [
            [0, hue, 0],
            [z * 0.9, hue],
            [1 - z * 0.9, hue],
            [1, hue, 0],
          ],
        ),
        1.2,
      )
      if (on > 0.01) {
        x.globalAlpha = off ? 0.6 : on
        if (dash) {
          x.fillStyle = c(off ? t.word : t.ink)
          x.fillRect(X + 6, y - h / 2 - 1.4, w - 12, 2)
        } else {
          const k: any = new Path2D(),
            g = (v: any) => (flip ? 2 * X + w - v : v)
          k.moveTo(g(X + 6), y - 10.6)
          k.lineTo(g(X + 9.4), y - 7.2)
          k.lineTo(g(X + 15.2), y - 14)
          x.lineCap = "round"
          stroke(x, k, c(off ? t.word : t.ink), 2)
        }
      }
      x.restore()
      if (focus) {
        const g = new Path2D()
        g.roundRect(X - 4, y - h - 5, w + 8, h + 9, 9)
        stroke(x, g, c(t.word), 1.5)
      }
    }

    L.check = (el: any, o: any = {}) => {
      const off: any = [],
        inp: any = el.querySelector("input"),
        ON = spring(0, 500),
        NEAR = spring(0, 420)
      let foc: any = false
      el.classList.add("light-check")
      if ("some" in o) inp.indeterminate = !!o.some
      const s: any = surface(
        el,
        (x: any, W: any, H: any, t: any) => {
          x.fillStyle = c(t.hair)
          x.fillRect(0, H - 1, W, 1)
          box(x, t, 6, H - 0.5, {
            on: cl(ON.v),
            dash: inp.indeterminate,
            near: NEAR.v,
            rest: 1,
            off: inp.disabled,
            focus: foc,
            flip: s.flip,
          })
        },
        { color: o.color, mirror: true },
      )
      s.springs = [ON, NEAR]
      const go = (jump?: any) => {
          const v = inp.checked || inp.indeterminate ? 1 : 0
          if (jump) ON.jump(v)
          else ON.to = v
          s.wake()
        },
        near = (v: any) => {
          NEAR.to = v && !inp.disabled ? 1 : 0
          s.wake()
        }
      on(off, inp, "change", () => {
        go()
        if (o.onChange) o.onChange(inp.checked)
      })
      on(off, el, "pointerenter", (e: any) => near(e.pointerType !== "touch"))
      on(off, el, "pointerleave", () => near(false))
      on(off, inp, "focus", () => {
        foc = inp.matches(":focus-visible")
        s.wake()
      })
      on(off, inp, "blur", () => {
        foc = false
        s.wake()
      })
      if (inp.form) on(off, inp.form, "reset", () => setTimeout(go))
      const mo: any = new MutationObserver(() => go())
      mo.observe(inp, { attributes: true, attributeFilter: ["disabled", "checked"] })
      go(true)
      s.draw()
      return {
        set(n: any) {
          if ("color" in n) s.paint(n.color)
          if ("some" in n) inp.indeterminate = !!n.some
          if ("checked" in n) inp.checked = !!n.checked
          if ("onChange" in n) o.onChange = n.onChange
          go()
          return this
        },
        destroy() {
          off.forEach((f: any) => f())
          mo.disconnect()
          s.destroy()
        },
      }
    }

    /* ---------- things that hang from a line: menu, search results, small words. the line itself bends, nothing is laid on top ---------- */
    // at() says where it leaves the line, in the window. it is asked again when the page moves, so the thing stays on its line
    const hang: any = ({
      from,
      at,
      w,
      h,
      cls = "",
      lean = 4,
      R = 18,
      r = 16,
      up = false,
      bare = false,
      foot = 0,
      top,
      color,
    }: any) => {
      h +=
        foot /* foot = it opens upwards but stands on the line under the thing itself: so high is the thing, it stays visible in the foot */
      const el = make(
          "div",
          "light-hang " + cls + (up ? " is-up" : ""),
          '<div class="light-hang-in"></div>',
        ),
        inn = el.firstChild,
        P = 60,
        H = spring(0, 300, 0.86),
        B0 = spring(-60, 420),
        B1 = spring(-20, 420),
        BA = spring(0, 300),
        off: any = []
      let gone = false,
        lit: any = null
      el.style.width = w + 2 * P + "px"
      el.style.height = h + "px"
      inn.style.left = inn.style.right = P + "px"
      if (foot) inn.style.bottom = foot + "px"
      ;(from.closest("dialog[open]") || document.body).append(el)
      if (el.showPopover) {
        el.popover = "manual"
        el.showPopover()
      }
      const wall =
          from.closest(".light-panel") ||
          (cls === "light-hint" && from.closest(".light-table[data-wall]")),
        place = () => {
          const z = el.currentCSSZoom || 1,
            p = at()
          el.style.left = p.x / z - P + "px"
          el.style.top = p.y / z + "px"
          /* inside a panel, or a table with a wall, its line ends at the walls */ if (wall) {
            const a = el.getBoundingClientRect(),
              b = wall.getBoundingClientRect()
            el.style.clipPath = `inset(-20px ${Math.max(0, (a.right - b.right) / z + 1.4)}px -20px ${Math.max(0, (b.left - a.left) / z + 1.4)}px)`
          }
        }
      place()
      on(
        off,
        window,
        "scroll",
        (e: any) => {
          if (!el.contains(e.target)) place()
        },
        { capture: true, passive: true },
      )
      on(off, window, "resize", place)
      const s: any = surface(
        el,
        (k: any, W: any, _: any, t: any) => {
          const hh = Math.max(0, H.v),
            p = new Path2D(),
            y = up ? h - 0.6 : 0.6,
            d = up ? -1 : 1,
            b_ = lit || t
          p.moveTo(0, y)
          bay(p, P, P + w, y, d * hh, R, r, lean)
          p.lineTo(W, y)
          const f = new Path2D(p),
            roof = top ? cl(top()) : 0
          f.closePath()
          /* no line to stand on: only the words, on the color of the page */ if (bare) {
            const v = cl(hh / h)
            k.save()
            k.globalAlpha = v
            k.fillStyle = k.shadowColor = c(t.page)
            k.shadowBlur = 9 * s.d
            k.beginPath()
            k.roundRect(P + 10, 7, w - 20, h - 14, 8)
            k.fill()
            k.fill()
            k.restore()
            inn.style.height = h + "px"
            inn.style.opacity = v
            if (gone && H.v < 1) {
              gone = false
              setTimeout(bye)
            }
            return
          }
          const body: any = t.w ? t.page : t.sheet
          k.fillStyle = foot
            ? ramp(
                k,
                [0, h - foot - 12],
                [0, h - foot],
                [
                  [0, body],
                  [1, body, 0],
                ],
              )
            : c(body)
          k.fill(f)
          if (hh > 4 && !foot) {
            k.globalAlpha = 1 - roof
            k.fillRect(P - R * 0.72, up ? y - 0.6 : 0, w + R * 1.44, 1.4)
            k.globalAlpha = 1
          }
          /* the old line ends where the shoulder begins to bend */ if (roof && hh > 4) {
            k.fillStyle = c(t.line, roof)
            k.fillRect(P - R + 1, y - 0.6, w + 2 * R - 2, 1.2)
          }
          if (BA.v > 0.01) {
            k.save()
            k.clip(f)
            k.globalAlpha = cl(BA.v)
            const a = B0.v,
              b = B1.v
            print(k, null, (q: any) => {
              q.fillStyle = ramp(
                q,
                [0, b - 4],
                [0, b + 22],
                [
                  [0, b_.body, 0.7],
                  [0.4, b_.deep, 0.3],
                  [1, b_.deep, 0],
                ],
              )
              q.fillRect(0, b - 4, W, 26)
            })
            k.fillStyle = ramp(
              k,
              [0, a],
              [0, b],
              [
                [0, b_.body],
                [0.45, b_.body],
                [1, b_.hot],
              ],
            )
            k.fillRect(0, a, W, b - a)
            k.restore()
          }
          stroke(
            k,
            p,
            ramp(
              k,
              [0, 0],
              [W, 0],
              [
                [0, t.line, 0],
                [(P * 0.8) / W, t.line],
                [1 - (P * 0.8) / W, t.line],
                [1, t.line, 0],
              ],
            ),
            1.2,
          )
          inn.style.height = Math.max(0, hh - 1 - foot) + "px"
          if (gone && H.v < 1) {
            gone = false
            setTimeout(bye)
          }
        },
        { out: [16, 0, 16, 0], from, color },
      )
      const bye: any = () => {
          off.forEach((f: any) => f())
          s.destroy()
          el.remove()
        },
        ink: any = () =>
          el.style.setProperty("--n-ink", c((lit || tones(core.ground(from), s.color)).ink))
      ink()
      s.springs = [H, B0, B1, BA]
      H.to = h
      s.wake()
      let shut = false
      return {
        el,
        inn,
        s,
        place,
        size(n: any) {
          h = n += foot
          el.style.height = n + "px"
          H.to = n
          s.wake()
        },
        band(a: any, b: any, jump: any, v: any) {
          if (a == null) {
            BA.to = 0
            s.wake()
            return
          }
          lit = v ? tones(core.ground(from), v) : null
          ink()
          if (jump || BA.v < 0.05) {
            B0.jump(a)
            B1.jump(b)
          }
          B0.s = a > B0.to ? 260 : 620
          B1.s = a > B0.to ? 620 : 260
          B0.to = a
          B1.to = b
          BA.to = 1
          s.wake()
        },
        close(now: any) {
          if (shut) return
          shut = true
          if (now) {
            bye()
            return
          }
          gone = true
          el.classList.add("is-gone")
          H.to = 0
          H.s = 700
          s.wake()
        },
      }
    }
    const room = (n: any) => {
        const r = n.getBoundingClientRect()
        return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right }
      },
      within = (x: any, w: any) =>
        cl(x, 8, Math.max(8, document.documentElement.clientWidth - w - 8)),
      wide = (n: any, cls = "") => {
        const m = make("div", "light-measure " + cls)
        m.append(n)
        document.body.append(m)
        const w = Math.ceil(m.getBoundingClientRect().width)
        m.remove()
        return w
      }

    /* ---------- menu ---------- */
    L.menu = (btn: any, o: any = {}) => {
      /* first the class: it takes the grey of a plain button away, so the part sees the page behind it */ btn.classList.add(
        "light-opener",
      )
      const off: any = [],
        ROW = 38,
        MOST = 8
      let open: any = null,
        ul: any = null,
        at = -1,
        typed: any = "",
        tt: any = 0,
        list: any = []
      const choice = "value" in o,
        kind = choice ? "listbox" : "menu",
        name = id()
      const tone = core.tone(btn),
        arrow =
          btn.querySelector("svg:last-child") || o.arrow === false
            ? null
            : (btn.insertAdjacentHTML("beforeend", icon("down")), btn.lastElementChild)
      btn.classList.add("light-opener")
      btn.toggleAttribute("data-alone", !o.line)
      btn.setAttribute("aria-haspopup", kind)
      btn.setAttribute("aria-expanded", "false")
      const ask = () => (list = typeof o.items === "function" ? o.items() : o.items || []),
        out = (e: any) => {
          if (open && !open.el.contains(e.target) && !btn.contains(e.target)) shut()
        },
        shut = (back?: any, now?: any) => {
          if (!open) return
          open.close(now)
          open = null
          at = -1
          btn.setAttribute("aria-expanded", "false")
          btn.removeAttribute("aria-controls")
          document.removeEventListener("pointerdown", out, true)
          if (back) btn.focus({ preventScroll: true })
        }
      const mark = (i: any, jump?: any, see = true) => {
        if (!list.length) return
        at = cl(i, 0, list.length - 1)
        const li = ul.children[at],
          q = list[at]
        if (see) {
          if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop
          if (li.offsetTop + ROW > ul.scrollTop + ul.clientHeight)
            ul.scrollTop = li.offsetTop + ROW - ul.clientHeight
        }
        ;[...ul.children].forEach((n, j) => n.toggleAttribute("data-on", j === at && !q.off))
        ul.setAttribute("aria-activedescendant", li.id)
        const y = li.offsetTop - ul.scrollTop + ul.offsetTop
        if (q.off) open.band(null)
        else open.band(y, y + ROW, jump, q.color)
      }
      const row = (q: any, i: any) => {
        const n = make("div"),
          a = make("span")
        a.textContent = q.label
        n.append(a)
        if (q.note != null) {
          const b = make("small")
          b.textContent = q.note
          n.append(b)
        }
        n.id = name + "-" + i
        n.setAttribute("role", choice ? "option" : "menuitem")
        if (choice) n.setAttribute("aria-selected", q.value === o.value)
        if (q.off) n.setAttribute("aria-disabled", "true")
        return n
      }
      const show = (byKey?: any) => {
        if (open) return
        ask()
        /* less room below than it needs: fewer rows, the rest by scrolling. only when not even three fit it opens upwards */ const below =
            innerHeight - room(btn).b - 8,
          all = Math.min(MOST, list.length),
          fit =
            o.line || all * ROW + (list.length > all ? 44 : 20) <= below
              ? all
              : Math.floor((below - 44) / ROW),
          n = fit >= Math.min(3, all) ? fit : all,
          more = list.length - n,
          rows: any = list.map(row),
          full = make("div", "light-hang-list")
        full.append(...rows.map((r: any) => r.cloneNode(true)))
        let w =
            o.width ||
            (btn.closest(".light-panel") ? btn.offsetWidth + 44 : cl(wide(full), 200, 340)),
          h0 = n * ROW + (more ? 44 : 20),
          h = o.snap ? Math.ceil(h0 / o.snap) * o.snap : h0,
          l = room(btn),
          line = () => (o.line ? o.line() : room(btn).b - 1),
          up = !o.line && l.b + h + 8 > innerHeight && l.y - h > 0,
          right = rtl(btn)
        if (up) w = Math.max(w, l.w + 44)
        open = hang({
          from: btn,
          at: () => {
            const l = room(btn)
            return { x: within(right ? l.r + 22 - w : l.x - 22, w), y: up ? l.y - h : line() }
          },
          w,
          h,
          up,
          foot: up ? l.h : 0,
          color: o.color,
          cls: "light-hang-menu",
        })
        ul = make("div", "light-hang-list")
        ul.id = name
        ul.tabIndex = -1
        ul.setAttribute("role", kind)
        ul.setAttribute(
          "aria-label",
          o.label || btn.getAttribute("aria-label") || btn.textContent.trim(),
        )
        ul.style.height = n * ROW + "px"
        ul.append(...rows)
        open.inn.append(ul)
        if (more) {
          const m = make("div", "light-hang-more")
          m.textContent = (o.more || ((k: any) => `${k} more below, or type a name`))(more)
          open.inn.append(m)
        }
        btn.setAttribute("aria-expanded", "true")
        btn.setAttribute("aria-controls", name)
        document.addEventListener("pointerdown", out, true)
        ul.addEventListener("pointermove", (e: any) => {
          const li = e.target.closest("[role=option],[role=menuitem]"),
            i = [...ul.children].indexOf(li)
          if (li && i !== at) mark(i, false, false)
        })
        ul.addEventListener("scroll", () => {
          if (at >= 0) mark(at, true, false)
        })
        ul.addEventListener("click", (e: any) => {
          const li = e.target.closest("[role=option],[role=menuitem]")
          if (li) pick([...ul.children].indexOf(li))
        })
        ul.addEventListener("keydown", key)
        ul.addEventListener("focusout", (e: any) => {
          if (
            open &&
            e.relatedTarget &&
            !open.el.contains(e.relatedTarget) &&
            !btn.contains(e.relatedTarget)
          )
            shut()
        })
        ul.focus({ preventScroll: true })
        if (choice)
          mark(
            Math.max(
              0,
              list.findIndex((q: any) => q.value === o.value),
            ),
            true,
          )
        else if (byKey)
          mark(
            Math.max(
              0,
              list.findIndex((q: any) => !q.off),
            ),
            true,
          )
      }
      const pick: any = (i: any) => {
        const q = list[i]
        if (!q || q.off) return
        if (choice) o.value = q.value
        shut(true)
        if (q.do) q.do(q)
        if (o.onChange) o.onChange(choice ? q.value : i, q)
      }
      const step = (from: any, k: any) => {
          let i = from
          do i += k
          while (list[i] && list[i].off)
          return list[i] ? i : from
        },
        key = (e: any) => {
          const n = list.length,
            k: any = by(
              {
                ArrowDown: at < 0 ? 0 : step(at, 1),
                ArrowUp: at < 0 ? n - 1 : step(at, -1),
                Home: 0,
                End: n - 1,
                PageDown: at + 7,
                PageUp: at - 7,
              },
              e.key,
            )
          if (k != null) {
            e.preventDefault()
            mark(k)
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            pick(at)
          } else if (e.key === "Escape") {
            e.preventDefault()
            e.stopPropagation()
            shut(true)
          } else if (e.key === "Tab") shut(true)
          else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            typed += e.key.toLowerCase()
            clearTimeout(tt)
            tt = setTimeout(() => {
              typed = ""
            }, 700)
            const f = list.findIndex((q: any) => q.label.toLowerCase().startsWith(typed))
            if (f >= 0) mark(f)
          }
        }
      on(off, btn, "click", (e: any) => {
        if (open) shut()
        else show(e.detail === 0)
      })
      on(off, btn, "keydown", (e: any) => {
        if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          e.preventDefault()
          show(true)
        }
      })
      return {
        set(n: any) {
          Object.assign(o, n)
          if (n.open !== undefined) {
            delete o.open
            if (n.open) show()
            else shut()
          }
          return this
        },
        open: () => show(true),
        close: () => shut(),
        destroy() {
          shut(false, true)
          off.forEach((f: any) => f())
          tone.stop()
          if (arrow) arrow.remove()
          btn.classList.remove("light-opener")
          for (const a of ["data-alone", "aria-haspopup", "aria-expanded", "aria-controls"])
            btn.removeAttribute(a)
        },
      }
    }

    /* ---------- a small word that hangs from the line under the thing it explains. no room below: in a table it stands on the line above its row, anywhere else it is the word alone, there is no line up there ---------- */
    L.hints = (scope = document, o: any = {}) => {
      const off: any = []
      let now: any = null,
        t: any = 0,
        who: any = null,
        told = false
      const hide = () => {
          clearTimeout(t)
          if (told && who) who.removeAttribute("aria-describedby")
          told = false
          who = null
          if (now) now.close()
          now = null
        },
        show = (el: any) => {
          if (who === el) return
          hide()
          const cut = el.hasAttribute("data-cut") && !el.dataset.hint
          if (cut && el.scrollWidth <= el.clientWidth + 1) return
          who = el
          t = setTimeout(() => {
            if (!el.isConnected) return
            const word = cut ? el.textContent : el.dataset.hint,
              m = make("div")
            m.textContent = word
            const w = Math.min(wide(m, "light-hint") + 36, innerWidth - 16),
              line = el.closest("[data-line]") || el,
              up = room(line).b + 60 > innerHeight,
              tr = up && el.closest("tr"),
              H = 38
            now = hang({
              from: el,
              at: () => {
                const l = room(el),
                  y = room(line).b,
                  x = within(cut ? (rtl(el) ? l.r + 18 - w : l.x - 18) : l.x + l.w / 2 - w / 2, w),
                  own = el.closest(".light-pages,.light-table[data-wall],.light-panel"),
                  q = own && room(own)
                return {
                  x: q && q.w > w ? cl(x, q.x, q.r - w) : x,
                  y: tr ? room(tr).y - H : up ? l.y - H + 4 : y - 1,
                }
              },
              w,
              h: H,
              cls: "light-hint",
              R: 12,
              r: 10,
              lean: 3,
              up,
              bare: up && !tr,
              color: o.color,
            })
            const d = make("div")
            d.textContent = word
            d.id = id()
            d.setAttribute("role", "tooltip")
            now.inn.append(d)
            if (
              !cut &&
              el.getAttribute("aria-label") !== word &&
              !el.hasAttribute("aria-describedby")
            ) {
              el.setAttribute("aria-describedby", d.id)
              told = true
            }
          }, 260)
        }
      on(off, scope, "pointerover", (e: any) => {
        if (e.pointerType === "touch") return
        const el = e.target.closest && e.target.closest("[data-hint],[data-cut]")
        if (el) show(el)
        else hide()
      })
      on(off, scope, "focusin", (e: any) => {
        const el = e.target.closest("[data-hint]")
        if (el && el.matches(":focus-visible")) show(el)
      })
      on(off, scope, "focusout", hide)
      on(off, scope, "pointerleave", hide)
      on(off, document, "pointerdown", hide, true)
      on(off, document, "keydown", (e: any) => {
        if (e.key === "Escape") hide()
      })
      return {
        set(n: any) {
          Object.assign(o, n)
          return this
        },
        show,
        hide,
        destroy() {
          hide()
          off.forEach((f: any) => f())
        },
      }
    }

    /* ---------- search. the field stands on a line, what it finds hangs under it ---------- */
    L.search = (field: any, o: any = {}) => {
      const off: any = [],
        inp: any = field.querySelector("input"),
        ROW = 42,
        name = id(),
        mac = /Mac|iPhone|iPad/.test(navigator.platform || ""),
        letter = o.key === undefined ? "k" : o.key,
        own: any = []
      let open: any = null,
        veil: any = null,
        at = 0,
        found: any = []
      const W: any = {
        none: (v: any) => `Nothing called "${v}"`,
        move: "move",
        open: "open",
        close: "close",
        ...o.words,
      }
      field.classList.add("light-search")
      const tone = core.tone(field)
      if (!field.querySelector("svg")) {
        inp.insertAdjacentHTML("beforebegin", icon("search"))
        own.push(inp.previousElementSibling)
      }
      if (letter && !field.querySelector("kbd")) {
        const k: any = make("kbd")
        k.textContent = (mac ? "⌘ " : "Ctrl ") + letter.toUpperCase()
        k.setAttribute("aria-hidden", "true")
        inp.after(k)
        own.push(k)
      }
      const out = (e: any) => {
          if (open && !open.el.contains(e.target) && !field.contains(e.target)) {
            shut()
            inp.blur()
          }
        },
        shut = (now?: any) => {
          if (!open) return
          if (o.onToggle) o.onToggle(false)
          open.close(now)
          open = null
          veil.classList.add("is-gone")
          const v = veil
          setTimeout(() => v.remove(), now ? 0 : 200)
          field.removeAttribute("data-open")
          inp.setAttribute("aria-expanded", "false")
          inp.removeAttribute("aria-activedescendant")
          document.removeEventListener("pointerdown", out, true)
        }
      const lis = () => [...open.inn.querySelectorAll("[role=option]")],
        mark = (i: any, jump?: any) => {
          const li = lis()
          if (!li.length) {
            open.band(null)
            return
          }
          at = (i + li.length) % li.length
          li.forEach((n, j) => {
            n.toggleAttribute("data-on", j === at)
            n.setAttribute("aria-selected", j === at)
          })
          inp.setAttribute("aria-activedescendant", li[at].id)
          const box = open.inn.firstChild,
            y = li[at].offsetTop
          if (y < box.scrollTop + 24) box.scrollTop = Math.max(0, y - 40)
          if (y + ROW > box.scrollTop + box.clientHeight) box.scrollTop = y + ROW - box.clientHeight
          open.band(y - box.scrollTop, y - box.scrollTop + ROW, jump)
        }
      const fill = (jump?: any) => {
        const word = inp.value.trim(),
          groups = (o.find ? o.find(word) : []).filter((g: any) => g.items.length)
        found = groups.flatMap((g: any) => g.items)
        let i = 0
        const box = make("div", "light-hang-found")
        box.id = name
        box.setAttribute("role", "listbox")
        box.setAttribute("aria-label", o.label || inp.getAttribute("aria-label") || inp.placeholder)
        if (!found.length) {
          const n = make("div", "light-hang-none")
          n.textContent = W.none(word)
          box.append(n)
        }
        for (const g of groups) {
          const set = make("div")
          set.setAttribute("role", "group")
          if (g.name) {
            const p = make("p")
            p.textContent = g.name
            p.id = name + "g" + i
            set.setAttribute("aria-labelledby", p.id)
            set.append(p)
          }
          for (const q of g.items) {
            const n = make("div"),
              a = make("span"),
              b = make("small")
            a.textContent = q.label
            b.textContent = q.note ?? ""
            n.append(a, b)
            n.id = name + "-" + i++
            n.setAttribute("role", "option")
            set.append(n)
          }
          box.append(set)
        }
        const end = make("footer")
        for (const [k, w] of [
          [["↑", "↓"], W.move],
          [["Enter"], W.open],
          [["Esc"], W.close],
        ]) {
          const s: any = make("span")
          for (const v of k) {
            const b = make("kbd")
            b.textContent = v
            s.append(b)
          }
          s.append(" " + w)
          end.append(s)
        }
        end.setAttribute("aria-hidden", "true")
        open.inn.replaceChildren(box, end)
        box.style.maxHeight = Math.max(140, innerHeight - room(field).b - 84) + "px"
        open.size(Math.ceil(box.offsetHeight) + 62)
        mark(0, jump)
      }
      const show = () => {
          if (open) return
          if (o.onToggle) o.onToggle(true)
          veil = make("div", "light-veil")
          veil.style.setProperty("--n-page", c(n255(core.ground(field))))
          veil.style.top = room(field).b + "px"
          document.body.append(veil)
          if (!calm) veil.animate([{ opacity: 0 }, {}], 200)
          field.dataset.open = ""
          inp.setAttribute("aria-expanded", "true")
          const narrow = () => document.documentElement.clientWidth < 600,
            w = () =>
              narrow()
                ? document.documentElement.clientWidth - 16
                : Math.max(field.offsetWidth + 48, 380)
          open = hang({
            from: field,
            at: () => {
              const l = room(field)
              return { x: within(rtl(field) ? l.r + 24 - w() : l.x - 24, w()), y: l.b - 1 }
            },
            w: w(),
            h: 100,
            cls: "light-hang-search",
            color: o.color,
          })
          document.addEventListener("pointerdown", out, true)
          open.inn.addEventListener("pointermove", (e: any) => {
            const i = lis().indexOf(e.target.closest("[role=option]"))
            if (i >= 0 && i !== at) mark(i)
          })
          open.inn.addEventListener("pointerdown", (e: any) => e.preventDefault())
          open.inn.addEventListener("click", (e: any) => {
            const i = lis().indexOf(e.target.closest("[role=option]"))
            if (i >= 0) pick(i)
          })
          fill(true)
        },
        pick: any = (i: any) => {
          const q = found[i]
          if (!q) return
          shut()
          inp.blur()
          if (q.do) q.do(q)
          if (o.onPick) o.onPick(q)
        }
      inp.setAttribute("role", "combobox")
      inp.setAttribute("aria-expanded", "false")
      inp.setAttribute("aria-controls", name)
      inp.setAttribute("aria-autocomplete", "list")
      inp.autocomplete = "off"
      inp.spellcheck = false
      on(off, inp, "focus", () => inp.select())
      on(off, inp, "click", show)
      on(off, inp, "input", () => {
        show()
        fill()
      })
      on(off, inp, "keydown", (e: any) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault()
          if (open) mark(at + (e.key === "ArrowDown" ? 1 : -1))
          else show()
        } else if (e.key === "Enter") {
          e.preventDefault()
          if (open) pick(at)
          else show()
        } else if (e.key === "Escape") {
          if (open) {
            e.preventDefault()
            e.stopPropagation()
          }
          shut()
          inp.blur()
        } else if (e.key === "Tab") shut()
      })
      on(off, inp, "blur", () =>
        setTimeout(() => {
          if (open && document.hasFocus() && !field.contains(document.activeElement)) shut()
        }),
      )
      if (letter)
        on(off, window, "keydown", (e: any) => {
          if (
            (e.ctrlKey || e.metaKey) &&
            !e.altKey &&
            !e.shiftKey &&
            e.key.toLowerCase() === letter
          ) {
            e.preventDefault()
            if (open) {
              shut()
              inp.blur()
            } else {
              inp.focus()
              show()
            }
          }
        })
      return {
        set(n: any) {
          Object.assign(o, n)
          if (n.words) Object.assign(W, n.words)
          if ("value" in n) {
            inp.value = n.value
            delete o.value
          }
          if (open) fill()
          return this
        },
        open(v: any) {
          if (v != null) inp.value = v
          inp.focus()
          show()
        },
        close: () => shut(),
        destroy() {
          shut(true)
          tone.stop()
          off.forEach((f: any) => f())
          own.forEach((n: any) => n.remove())
          for (const a of ["role", "aria-expanded", "aria-controls", "aria-autocomplete"])
            inp.removeAttribute(a)
        },
      }
    }

    /* ---------- pages. the floor rises under the page you are on ---------- */
    // which numbers are shown. -1 = a gap
    const pageList = (n: any, now: any) =>
      n <= 7
        ? [...Array(n).keys()]
        : now < 4
          ? [0, 1, 2, 3, 4, -1, n - 1]
          : now > n - 5
            ? [0, -1, n - 5, n - 4, n - 3, n - 2, n - 1]
            : [0, -1, now - 1, now, now + 1, -1, n - 1]
    L.pages = (el: any, o: any = {}) => {
      const off: any = [],
        own = !el.querySelector("button")
      el.classList.add("light-pages")
      let n = Math.max(1, o.count || 1),
        now: any = o.page || 0
      const A = spring(0, 300),
        B = spring(40, 300),
        UP = spring(0, 300),
        W: any = {
          before: "Page before",
          after: "Page after",
          page: (k: any) => `Page ${k}`,
          ...o.words,
        }
      const s: any = surface(
        el,
        (x: any, w: any, H: any, t: any) => {
          const p = new Path2D(),
            f = new Path2D(),
            y = H - 0.6
          p.moveTo(-4, y)
          bay(p, A.v, B.v, y, -40 * UP.v, 14, 9, 4)
          p.lineTo(w + 4, y)
          f.addPath(p)
          f.closePath()
          if (UP.v > 0.02) {
            x.fillStyle = c(t.page)
            x.fillRect(A.v + 1, H - 1.4, B.v - A.v - 2, 1.4)
          }
          x.fillStyle = ramp(
            x,
            [0, H - 42],
            [0, H],
            [
              [0, t.rise],
              [1, t.w ? [246, 247, 249] : [14, 16, 19]],
            ],
          )
          x.fill(f)
          stroke(
            x,
            p,
            ramp(
              x,
              [A.v - 180, 0],
              [B.v + 180, 0],
              [
                [0, t.hair],
                [0.38, t.rest],
                [0.62, t.rest],
                [1, t.hair],
              ],
            ),
            1.2,
          )
          foot(el, x, y, t, p)
        },
        { color: o.color },
      )
      s.springs = [A, B, UP]
      const aim = (jump?: any) => {
        const b = el.querySelector("[aria-current]"),
          many = el.querySelectorAll("[aria-current],[data-p]").length > 3
        if (!b || (!many && own && n < 2)) {
          UP.to = 0
          s.wake()
          return
        }
        const a = b.offsetLeft,
          z = a + b.offsetWidth
        if (jump || UP.v < 0.05) {
          A.jump(a)
          B.jump(z)
          UP.jump(1)
        } else {
          const r = a > A.to
          A.s = r ? 190 : 480
          B.s = r ? 480 : 190
          A.to = a
          B.to = z
        }
        UP.to = 1
        s.wake()
      }
      const draw = (jump?: any) => {
        if (!own) {
          aim(jump)
          return
        }
        const here: any = document.activeElement,
          had = el.contains(here) && here.dataset.p
        ;[...el.querySelectorAll("button,i")].forEach((q) => q.remove())
        const b = (html: any, p: any, word: any, dead?: any) => {
          const q = make("button", "", html)
          q.type = "button"
          q.dataset.p = p
          q.setAttribute("aria-label", word)
          q.disabled = !!dead
          el.append(q)
          return q
        }
        b(icon("left"), "b", W.before, !now).dataset.hint = W.before
        for (const i of pageList(n, now)) {
          if (i < 0) {
            el.append(make("i", "", "…"))
            continue
          }
          const q = b((i + 1).toLocaleString(o.lang), i, W.page(i + 1))
          if (i === now) q.setAttribute("aria-current", "page")
        }
        b(icon("right"), "a", W.after, now >= n - 1).dataset.hint = W.after
        if (had)
          (
            el.querySelector(`[data-p="${had}"]:not(:disabled)`) ||
            el.querySelector("[aria-current]")
          ).focus()
        aim(jump)
      }
      const go = (i: any) => {
        i = cl(i, 0, n - 1)
        if (i === now) return
        now = i
        draw()
        if (o.onChange) o.onChange(now)
      }
      if (own)
        on(off, el, "click", (e: any) => {
          const b = e.target.closest("button")
          if (!b) return
          const v = b.dataset.p
          go(v === "b" ? now - 1 : v === "a" ? now + 1 : +v)
        })
      for (const k of ["focusin", "focusout"])
        on(off, el, k, () => requestAnimationFrame(() => s.draw()))
      s.again = () => aim(true)
      const mo: any = own ? null : new MutationObserver(() => aim())
      if (mo)
        mo.observe(el, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ["aria-current"],
        })
      draw(true)
      return {
        set(q: any, jump: any) {
          if ("color" in q) s.paint(q.color)
          Object.assign(o, q)
          if (q.words) Object.assign(W, q.words)
          if ("count" in q || "page" in q) {
            n = Math.max(1, q.count ?? n)
            now = cl(q.page ?? now, 0, n - 1)
            draw(jump)
          }
          return this
        },
        go,
        get page() {
          return now
        },
        get count() {
          return n
        },
        destroy() {
          off.forEach((f: any) => f())
          if (mo) mo.disconnect()
          if (own) el.querySelectorAll("button,i").forEach((q: any) => q.remove())
          s.destroy()
        },
      }
    }

    /* ---------- table. rows are lines. the chosen row is lit between its two lines, and with a wall on its right the wall opens there ---------- */
    L.table = (el: any, o: any = {}) => {
      const off: any = [],
        own = !el.querySelector("table"),
        ROW = 44,
        F0 = spring(0, 320),
        F1 = spring(0, 320),
        OP = spring(0, 260),
        NEAR = spring(0, 300),
        LOAD = {
          on: false,
          n: 0,
          t: 0,
          go(dt: any, still: any) {
            this.t += dt
            return this.on && !still && el.isConnected
          },
        }
      let rows: any = [],
        pick: any = null,
        sort: any = o.sort || null,
        ticked = new Set<any>(),
        hot: any = -1,
        kf: any = -1,
        hf: any = null,
        foc: any = null,
        M: any = null,
        ons: any = new Map()
      const W: any = {
        all: "Choose all on this page",
        one: "Choose this row",
        wait: "Loading",
        ...o.words,
      }
      el.classList.add("light-table")
      el.toggleAttribute("data-still", o.pick === false)
      el.toggleAttribute("data-wall", !!o.wall)
      if (own) {
        const cols = o.columns,
          tick = o.onTick || o.ticks
        el.append(
          make(
            "div",
            "",
            `<table role="grid"><thead><tr>${tick ? '<th class="light-tick"><input type="checkbox"></th>' : ""}</tr></thead><tbody></tbody></table>`,
          ).firstChild,
        )
        const tr = el.querySelector("thead tr")
        for (const q of cols) {
          const th = make(
            "th",
            [q.num && "num", q.strong && "strong", q.bar && "bar", q.cls].filter(Boolean).join(" "),
          )
          th.scope = "col"
          if (q.width) th.style.width = q.width
          if (q.sort === false || !q.key) th.textContent = q.label
          else {
            const b = make("button")
            b.type = "button"
            b.dataset.sort = q.key
            b.textContent = q.label
            th.append(b)
          }
          if (q.head) {
            th.textContent = ""
            th.append(q.head)
          }
          tr.append(th)
        }
      }
      const table: any = el.querySelector("table"),
        head: any = table.tHead ? table.tHead.rows[0] : null,
        body: any = table.tBodies[0],
        headIn: any = head && head.querySelector(".light-tick input"),
        R = () => [...body.rows].filter((r) => !r.matches(".light-wait,.light-empty")),
        inputOf = (r: any) => r.querySelector(".light-tick input"),
        picked = () => R().findIndex((r) => r.getAttribute("aria-selected") === "true")
      if (el.hasAttribute("aria-label") && !table.hasAttribute("aria-label"))
        table.setAttribute("aria-label", el.getAttribute("aria-label"))
      if (headIn) headIn.setAttribute("aria-label", W.all)
      const s: any = surface(
        el,
        (x: any, w: any, H: any, t: any) => {
          if (!M) return
          const HEAD = M.head,
            n = M.rows.length,
            y = (i: any) => (i < 1 ? HEAD : i <= n ? M.rows[i - 1] : HEAD + i * ROW),
            a = F0.v,
            b = F1.v,
            op = OP.v,
            mid = (a + b) / 2,
            part = OP.to ? op : 1 /* it fades where it stands, its lines never cross the words */,
            y0 = mix(mid, a, part),
            y1 = mix(mid, b, part),
            end = H + 1 + (o.below || 0),
            wall = !!o.wall,
            far = w
          const R0 = wall ? Math.min(18, Math.max(0, y0 - HEAD)) * cl(op * 1.4) : 0,
            R1 = wall ? Math.min(18, Math.max(0, end - y1)) * cl(op * 1.4) : 0
          if (op > 0.01) {
            const f = new Path2D()
            f.moveTo(far, y0 - R0)
            f.lineTo(w, y0 - R0)
            if (R0 > 0.5) f.arcTo(w, y0, w - R0, y0, R0)
            f.lineTo(0, y0)
            f.lineTo(0, y1)
            if (R1 > 0.5) f.arcTo(w, y1, w, y1 + R1, R1)
            else f.lineTo(w, y1)
            f.lineTo(far, y1 + R1)
            f.closePath()
            x.fillStyle = c(t.sheet)
            x.fill(f)
            // the light lies along both lines, strongest where they end or bend. with a wall it goes around the corners and dies away on the wall
            const FAR = 110,
              opens = wall || el.hasAttribute("data-side"),
              long = opens ? 200 : Math.min(420, w * 0.5),
              up = wall ? cl(R0 / 18) : 1,
              in_ = (n: any) => (v: any) =>
                ramp(
                  x,
                  [w - long, 0],
                  [w, 0],
                  [
                    [0, v, 0],
                    [0.4, v, 0.12 * n],
                    [0.75, v, 0.55 * n],
                    [1, v, n],
                  ],
                ),
              way = (Y: any, d: any, R: any, len: any) => {
                const p = new Path2D()
                p.moveTo(w - long, Y)
                if (opens && R > 0.5) {
                  p.lineTo(w - R, Y)
                  p.arcTo(w, Y, w, Y + 60 * d, R)
                  p.lineTo(w, Y + Math.max(R, len) * d)
                } else p.lineTo(w + 20, Y)
                return p
              },
              bend = (R: any) => (wall ? R : 18),
              dn = Math.min(FAR, end - y1),
              hi_ = Math.min(FAR, y0 - HEAD),
              low = way(y1, 1, bend(R1), dn),
              top = way(y0, -1, bend(R0), hi_),
              row = new Path2D()
            row.rect(0, y0, w, y1 - y0)
            hug(
              x,
              row,
              [
                [low, in_(op)],
                [top, in_(op * up)],
              ],
              16,
              t,
              [w, F1.to],
              [w - long, y0, w, y1],
            )
            if (wall) {
              const col = new Path2D(),
                out_ = (Y: any, d: any, len: any, n: any) => (v: any) =>
                  ramp(
                    x,
                    [0, Y],
                    [0, Y + Math.max(1, len) * d],
                    [
                      [0, v, n],
                      [0.25, v, 0.62 * n],
                      [0.6, v, 0.16 * n],
                      [1, v, 0],
                    ],
                  )
              col.rect(w, HEAD, 18, end - HEAD)
              if (R1 > 0.5) {
                col.moveTo(w - R1, y1)
                col.lineTo(w, y1)
                col.lineTo(w, y1 + R1)
                col.arcTo(w, y1, w - R1, y1, R1)
                col.closePath()
              }
              if (R0 > 0.5) {
                col.moveTo(w - R0, y0)
                col.arcTo(w, y0, w, y0 - R0, R0)
                col.lineTo(w, y0)
                col.closePath()
              }
              hug(
                x,
                col,
                [
                  [low, out_(y1, 1, dn, op)],
                  [top, out_(y0, -1, hi_, op * up)],
                ],
                16,
                t,
                [w, F1.to],
                [w - 20, y0 - hi_ - 2, w + 20, y1 + dn + 2],
              )
            }
          }
          const hue = (i: any, near: any) =>
            i ? t.hair.map((v: any, k: any) => v + (t.line[k] - v) * near) : t.line
          for (let i = 0; i <= n; i++) {
            const Y = y(i),
              near = hot >= 0 && (i === hot || i === hot + 1) ? NEAR.v : 0,
              hidden = op > 0.3 && Y > y0 - 2 && Y < y1 + 2
            x.fillStyle = c(hue(i, near))
            if (!hidden || (!i && R0 < 1 && y0 > HEAD + 1)) x.fillRect(0, Y - 0.5, w, 1)
            if (!hidden && i && wall) web(x, w, Y, 6 + 8 * near, c(hue(i, near)), [1, 0, 1, 1])
          }
          // how much: the row's own line gets thicker
          if (M.bar) {
            const [l, full] = M.bar
            M.amount.forEach((v: any, i: any) => {
              if (v == null) return
              const k: any = Math.max(6, (full * v) / M.top),
                Y = y(i + 1) + 0.5,
                h = 3.4,
                p = new Path2D(),
                e = Math.min(22, k * 0.5)
              p.moveTo(l, Y)
              p.lineTo(l, Y - h)
              p.lineTo(l + k - e, Y - h)
              p.quadraticCurveTo(l + k - e * 0.4, Y - h, l + k, Y - 0.9)
              p.lineTo(l + k, Y)
              p.closePath()
              x.fillStyle =
                i === M.on
                  ? ramp(
                      x,
                      [l, 0],
                      [l + k, 0],
                      [
                        [0, t.hot],
                        [1, t.body],
                      ],
                    )
                  : c(t.w ? t.rest : t.line.map((q: any) => q + 40))
              x.fill(p)
            })
          }
          // sorted by: the head line swells under the word
          const under = (k: any, v: any) => {
            if (k)
              swell(
                x,
                k.x,
                k.x + k.w,
                HEAD,
                ramp(
                  x,
                  [k.x - 14, 0],
                  [k.x + k.w + 14, 0],
                  [
                    [0, v, 0],
                    [0.14, v],
                    [0.86, v],
                    [1, v, 0],
                  ],
                ),
              )
          }
          under(M.sort, t.body)
          if (hf) under(s.at(hf), t.word)
          // the lit lines, and the wall that opens
          const start = HEAD + (o.start ?? 24),
            glow = (p: any) => {
              const k: any = x.createLinearGradient(0, 0, w, 0)
              k.addColorStop(0, c(t.body, 0.22 * op))
              k.addColorStop(0.6, c(t.body, 0.7 * op))
              k.addColorStop(1, c(t.body, op))
              x.strokeStyle = k
              x.lineWidth = 1.3
              x.stroke(p)
            }
          if (op > 0.01) {
            const hi = new Path2D(),
              lo = new Path2D()
            if (wall) {
              hi.moveTo(w - 0.5, Math.min(start, y0 - R0))
              hi.lineTo(w - 0.5, Math.max(HEAD, y0 - R0))
              if (R0 > 0.5) hi.arcTo(w - 0.5, y0, w - 40, y0, R0)
              else hi.lineTo(w - 0.5, y0)
            } else hi.moveTo(w, y0)
            hi.lineTo(0, y0)
            lo.moveTo(0, y1)
            if (R1 > 0.5) lo.arcTo(w - 0.5, y1, w - 0.5, end, R1)
            else lo.lineTo(w - 0.5, y1)
            if (wall) lo.lineTo(w - 0.5, end)
            stroke(x, hi, c(t.hair))
            stroke(x, lo, c(t.hair))
            x.save()
            const z = new Path2D()
            z.rect(0, y0 - R0 - 1, w + 2, y1 - y0 + R0 + R1 + 2)
            x.clip(z)
            glow(hi)
            glow(lo)
            x.restore()
            if (wall)
              for (const [Y, d, stop] of [
                [y1 + R1, 1, end],
                [y0 - R0, -1, HEAD],
              ]) {
                const len = Math.min(70, Math.abs(stop - Y)),
                  g = new Path2D()
                if (len < 1) continue
                g.moveTo(w - 0.5, Y)
                g.lineTo(w - 0.5, Y + len * d)
                stroke(
                  x,
                  g,
                  ramp(
                    x,
                    [0, Y],
                    [0, Y + len * d],
                    [
                      [0, t.body, op],
                      [0.3, t.body, 0.6 * op],
                      [1, t.body, 0],
                    ],
                  ),
                  1.3,
                )
              }
          } else if (wall) {
            const p = new Path2D()
            p.moveTo(w - 0.5, start)
            p.lineTo(w - 0.5, end)
            stroke(x, p, c(t.hair))
          }
          // still coming: a slow light runs along every line, one after the other
          if (LOAD.on)
            for (let i = 1; i <= LOAD.n; i++) {
              const Y = HEAD + i * ROW,
                u = s.still ? 0.5 : ((((LOAD.t * 0.42 - i * 0.07) % 1.5) + 1.5) % 1.5) - 0.25,
                m = u * w,
                r = w * 0.24,
                g = x.createLinearGradient(m - r, 0, m + r, 0)
              x.fillStyle = c(t.hair)
              x.fillRect(0, Y - 0.5, w, 1)
              g.addColorStop(0, c(t.body, 0))
              g.addColorStop(0.5, c(t.body, 0.95))
              g.addColorStop(1, c(t.body, 0))
              x.fillStyle = g
              x.fillRect(0, Y - 0.5, w, 1)
              const p = new Path2D()
              p.moveTo(m - r * 0.5, Y)
              p.quadraticCurveTo(m, Y - 4.5, m + r * 0.5, Y)
              p.closePath()
              x.fillStyle = g
              x.fill(p)
            }
          // tick boxes stand on the lines
          if (M.tick != null) {
            const X = M.tick,
              some = M.ticks.filter(Boolean).length,
              any = ticked.size || some
            if (headIn)
              box(x, t, X, HEAD - 0.5, {
                on: some ? 1 : 0,
                dash: some > 0 && some < n,
                near: foc === headIn || hot === -2 ? 1 : some || touch ? 0.45 : 0,
                focus: foc === headIn,
                flip: s.flip,
              })
            M.inputs.forEach((q: any, i: any) => {
              if (!q) return
              const v = ons.get(q)
              box(x, t, X, y(i + 1) - 0.5, {
                on: v ? cl(v.v) : 0,
                near: foc === q ? 1 : hot === i ? NEAR.v : any || touch ? 0.45 : 0,
                off: q.disabled,
                focus: foc === q,
                flip: s.flip,
              })
            })
          }
          if (kf >= 0 && kf < n) {
            const g = new Path2D()
            g.roundRect(8, y(kf) + 4, w - 16 - (wall ? 8 : 0), y(kf + 1) - y(kf) - 8, 8)
            stroke(x, g, c(t.word), 1.5)
          }
        },
        {
          out: o.wall
            ? rtl(el)
              ? [0, 0, (o.below || 0) + 1, 20]
              : [0, 20, (o.below || 0) + 1, 0]
            : [0, 0, (o.below || 0) + 1, 0],
          color: o.color,
          mirror: true,
        },
      )
      s.springs = [F0, F1, OP, NEAR, LOAD]
      s.flip = rtl(el)
      // everything that is asked from the page is asked here, once, never while something moves
      const measure = () => {
        s.flip = rtl(el)
        const list: any = R(),
          bar = head && head.querySelector(".bar"),
          tickCell = head && head.querySelector(".light-tick"),
          cell: any = tickCell || (list[0] && list[0].querySelector(".light-tick")),
          box_ = (n: any) => {
            const a = s.at(n),
              g = getComputedStyle(n),
              l = parseFloat(g.paddingInlineStart) || 0,
              r = parseFloat(g.paddingInlineEnd) || 0
            return { x: a.x + l, w: a.w - l - r }
          },
          sorted =
            head && head.querySelector("[aria-sort=ascending] button,[aria-sort=descending] button")
        let bars: any = null
        if (bar) {
          const b = box_(bar)
          bars = [b.x + 14, b.w - 14]
        }
        const amount = list.map((r: any) =>
            r.dataset.amount == null || r.dataset.amount === "" ? null : +r.dataset.amount,
          ),
          inputs = list.map(inputOf)
        M = {
          head: head ? s.at(head).y + s.at(head).h : 0,
          rows: list.map((r: any) => {
            const a = s.at(r)
            return a.y + a.h
          }),
          bar: bars,
          amount,
          top: Math.max(o.most || 0, 1e-9, ...amount.map((v: any) => v || 0)),
          tick: cell ? box_(cell).x : null,
          inputs,
          ticks: inputs.map((q: any) => !!q && q.checked),
          sort: sorted ? s.at(sorted) : null,
          on: picked(),
        }
      }
      const place = (jump: any) => {
        const list: any = R(),
          i = picked()
        if (o.onPlace) o.onPlace(i)
        if (i < 0) OP.to = 0
        else {
          const a = i ? M.rows[i - 1] : M.head,
            b = M.rows[i]
          if (OP.v < 0.05 || jump) {
            F0.jump(a)
            F1.jump(b)
          }
          const dn = a > F0.to
          F0.s = dn ? 190 : 420
          F1.s = dn ? 420 : 190
          F0.to = a
          F1.to = b
          OP.to = 1
          if (jump) OP.jump(1)
        }
        list.forEach((r: any, j: any) => {
          r.tabIndex = (i < 0 ? j === 0 : j === i) ? 0 : -1
        })
        s.wake()
      }
      const sync = (jump?: any) => {
        measure()
        const list: any = M.inputs.filter(Boolean)
        ons = new Map([...ons].filter(([q]) => list.includes(q)))
        for (const q of list) {
          let v = ons.get(q)
          if (!v) ons.set(q, (v = spring(q.checked ? 1 : 0, 500)))
          v.to = q.checked ? 1 : 0
        }
        s.springs = [F0, F1, OP, NEAR, LOAD, ...ons.values()]
        if (headIn) {
          const k: any = M.ticks.filter(Boolean).length
          headIn.checked = k > 0 && k === M.inputs.length
          headIn.indeterminate = k > 0 && k < M.inputs.length
        }
        place(jump)
      }
      s.again = () => {
        measure()
        place(true)
      }
      const choose = (i: any, focus?: any) => {
          const r = R()[i]
          if (!r || o.pick === false) return
          if (own) {
            pick = rows[i]
            R().forEach((n, j) => n.setAttribute("aria-selected", j === i))
            sync()
          }
          if (focus) r.focus({ preventScroll: true })
          if (o.onPick) o.onPick(own ? pick : i, i)
        },
        told = () => {
          if (o.onTick) o.onTick(ticked)
        }
      const tick = (i: any, v: any) => {
        if (own) {
          if (v) ticked.add(rows[i])
          else ticked.delete(rows[i])
          sync()
          told()
        } else {
          sync()
          if (o.onTick) o.onTick(i, v)
        }
      }
      on(off, body, "click", (e: any) => {
        const r = e.target.closest("tr"),
          stop = e.target.closest("a,button,input,label,select,textarea,.light-tick")
        if (r && !(stop && r.contains(stop))) choose(R().indexOf(r))
      })
      on(off, body, "change", (e: any) => {
        if (e.target.closest(".light-tick"))
          tick(R().indexOf(e.target.closest("tr")), e.target.checked)
      })
      if (headIn)
        on(off, headIn, "change", () => {
          const v = headIn.checked
          if (own) {
            rows.forEach((q: any) => (v ? ticked.add(q) : ticked.delete(q)))
            M.inputs.forEach((q: any) => {
              if (q) q.checked = v
            })
            sync()
            told()
          } else if (o.onTick) o.onTick(-1, v)
        })
      on(off, el, "pointermove", (e: any) => {
        const r = e.target.closest("tr"),
          i =
            r && r === head ? (e.target.closest(".light-tick") ? -2 : -1) : r ? R().indexOf(r) : -1
        if (i !== hot) {
          hot = i
          NEAR.v = 0
          NEAR.to = i >= 0 ? 1 : 0
          s.wake()
        }
      })
      on(off, el, "pointerleave", () => {
        hot = -1
        s.wake()
      })
      on(off, el, "focusin", (e: any) => {
        const r = e.target.closest("tr"),
          vis = e.target.matches(":focus-visible")
        hf =
          vis && head && head.contains(e.target) && e.target.tagName === "BUTTON" ? e.target : null
        kf = vis && e.target === r ? R().indexOf(r) : -1
        foc = vis && e.target.type === "checkbox" ? e.target : null
        s.draw()
      })
      on(off, el, "focusout", () => {
        hf = null
        kf = -1
        foc = null
        s.draw()
      })
      on(off, body, "keydown", (e: any) => {
        const r = e.target.closest("tr"),
          i = R().indexOf(r),
          k: any = e.key
        if (i < 0 || e.target.closest("input:not([type=checkbox]),select,textarea")) return
        if (k === "ArrowDown" || k === "ArrowUp") {
          e.preventDefault()
          const n = i + (k === "ArrowDown" ? 1 : -1)
          if (n < 0 || n >= R().length) {
            if (o.onEdge) o.onEdge(n < 0 ? -1 : 1)
            return
          }
          choose(n, true)
          if (o.pick === false) R()[n].focus({ preventScroll: true })
          kf = n
          s.draw()
        } else if (e.target === r && k === " ") {
          e.preventDefault()
          const q = inputOf(r)
          if (q && !q.disabled) q.click()
        } else if (e.target === r && k === "Enter") {
          e.preventDefault()
          choose(i)
        } else if (k === "PageDown" || k === "PageUp") {
          if (o.onEdge) {
            e.preventDefault()
            o.onEdge(k === "PageDown" ? 1 : -1)
          }
        }
      })
      const heads = () => {
        if (!head || !own) return
        head.querySelectorAll("[data-sort]").forEach((b: any) => {
          b.parentNode.setAttribute(
            "aria-sort",
            sort && b.dataset.sort === sort.key
              ? sort.dir < 0
                ? "descending"
                : "ascending"
              : "none",
          )
        })
      }
      if (head)
        on(off, head, "click", (e: any) => {
          const b = e.target.closest("[data-sort]")
          if (!b) return
          if (own) {
            const q = o.columns.find((q: any) => q.key === b.dataset.sort)
            sort = { key: q.key, dir: sort && sort.key === q.key ? -sort.dir : q.first || -1 }
            heads()
            if (!o.onSort) order()
            sync()
            if (o.onSort) o.onSort(sort)
          } else if (o.onSort) o.onSort(b.dataset.sort)
        })
      // nobody sorts the rows? then the table does, by what the column shows or by its value(row)
      const order = () => {
        const q = sort && o.columns.find((q: any) => q.key === sort.key)
        if (!q) return
        const f = q.value || ((r: any) => r[q.key] ?? q.show(r))
        fill(
          [...rows].sort((a, b) => {
            const u = f(a),
              v = f(b)
            return (typeof u === "string" ? u.localeCompare(v) : u - v) * sort.dir
          }),
        )
      }
      const span = () => (head ? head.cells.length : 1),
        fill = (list: any, jump?: any) => {
          const here: any = document.activeElement,
            had = here && body.contains(here) ? R().indexOf(here.closest("tr")) : -1
          LOAD.on = false
          el.removeAttribute("aria-busy")
          rows = list
          kf = -1
          body.replaceChildren(
            ...list.map((q: any) => {
              const r = make("tr")
              r.dataset.line = ""
              r.setAttribute("aria-selected", q === pick)
              if (o.amount) r.dataset.amount = o.amount(q)
              if (headIn) {
                const d = make("td", "light-tick", '<input type="checkbox" tabindex="-1">'),
                  i = d.firstChild
                i.checked = ticked.has(q)
                i.setAttribute("aria-label", typeof W.one === "function" ? W.one(q) : W.one)
                r.append(d)
              }
              for (const k of o.columns) {
                const d = make(
                    "td",
                    [k.num && "num", k.strong && "strong", k.cls].filter(Boolean).join(" "),
                  ),
                  v = k.show ? k.show(q) : q[k.key]
                let at = d
                if (k.cut) {
                  at = make("span", "light-cut")
                  at.dataset.cut = ""
                  d.append(at)
                }
                if (v instanceof Node) at.append(v)
                else at.textContent = v ?? ""
                r.append(d)
              }
              return r
            }),
          )
          sync(jump)
          if (had >= 0 && !body.contains(document.activeElement)) {
            const r = R()[Math.min(had, list.length - 1)]
            if (r) r.focus({ preventScroll: true })
          }
        }
      const line = (cls: any, n: any) => {
        rows = []
        const r = make("tr", cls),
          d = make("td")
        d.colSpan = span()
        d.append(n)
        r.append(d)
        body.replaceChildren(r)
        sync()
      }
      let mo: any = null
      if (own) {
        heads()
        fill(o.rows || [], true)
        if (!o.onSort && sort) order()
      } else {
        sync(true)
        mo = new MutationObserver(() => sync())
        mo.observe(table, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ["aria-selected", "aria-sort", "data-amount", "disabled"],
        })
      }
      return {
        el,
        table,
        sync: () => sync(),
        set(n: any, jump: any) {
          if ("color" in n) s.paint(n.color)
          Object.assign(o, n)
          if (n.words) Object.assign(W, n.words)
          if ("sort" in n) {
            sort = n.sort
            heads()
          }
          if ("pick" in n && own && n.pick !== false) {
            pick = n.pick
            R().forEach((r, j) => r.setAttribute("aria-selected", rows[j] === pick))
          }
          if ("rows" in n && own) fill(n.rows, jump)
          else sync(jump)
          if ("loading" in n) this.loading(n.loading)
          return this
        },
        get picked() {
          return pick
        },
        get ticked() {
          return ticked
        },
        get rows() {
          return rows
        },
        clear() {
          ticked.clear()
          if (own) fill(rows)
          told()
        },
        // how many rows fit in the height it has
        get room() {
          return Math.max(3, Math.floor((el.clientHeight - (M ? M.head : ROW)) / ROW))
        },
        loading(v: any) {
          LOAD.on = !!v
          LOAD.n = v === true ? this.room : +v || 0
          el.toggleAttribute("aria-busy", !!v)
          if (v) {
            el.setAttribute("aria-busy", "true")
            if (own) {
              const n = make("span")
              n.textContent = W.wait
              line("light-wait", n)
              body.rows[0].cells[0].style.height = LOAD.n * ROW + "px"
            }
          }
          s.wake()
        },
        empty(title: any, text: any, act: any, go: any) {
          LOAD.on = false
          const n = make("div", "", "<b></b><p></p>")
          n.firstChild.textContent = title
          n.lastChild.textContent = text || ""
          if (act) {
            const b = make("button")
            b.type = "button"
            b.textContent = act
            b.onclick = go
            n.append(b)
          }
          line("light-empty", n)
        },
        focusRow(i: any) {
          choose(i, true)
          kf = i
          s.wake()
        },
        destroy() {
          off.forEach((f: any) => f())
          if (mo) mo.disconnect()
          s.destroy()
          if (own) table.remove()
        },
      }
    }

    // for parts of your own that are drawn the same way
    L.lines = {
      by,
      surface,
      hang,
      spring,
      bay,
      under,
      web,
      stroke,
      ramp,
      print,
      hug,
      swell,
      foot,
      box,
      c,
      cl,
      mix,
      make,
      tones,
      rtl,
      icon,
      pageList,
      touch,
      room,
      within,
    }
  }
  return root.Light
}
