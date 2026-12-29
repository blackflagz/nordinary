// Nordinary, MIT licence, (c) 2026 Hamza Atabrour
// A line chart. Its floor dips into all the days there are, and the light of the chosen days rises out of there. No dependencies.

import { linesCore, type LineHandle } from "@/registry/light/lib/light-lines"

/* eslint-disable @typescript-eslint/no-explicit-any */
let make: any = null
/** Draws the chart. Call it in the browser, after the element is on the page. */
export function createLightChart(
  element: HTMLElement,
  options: Record<string, unknown>,
): LineHandle {
  make ??= start()
  return make(element, options)
}

function start() {
  const root: any = { Light: linesCore() }
  {
    const L = root.Light,
      { by, surface, spring, bay, under, web, stroke, ramp, print, c, cl, mix, make } = L.lines,
      sm = (x: any) => ((x = cl(x)), x * x * (3 - 2 * x)),
      DAY = 864e5

    L.chart = (el: any, o: any = {}) => {
      const off: any = [],
        on: any = (n: any, t: any, f: any) => {
          n.addEventListener(t, f)
          off.push(() => n.removeEventListener(t, f))
        },
        W: any = {
          week: (d: any) => `Week of ${d}`,
          none: "Nothing",
          days: (n: any) => (n === 1 ? "1 day" : `${n} days`),
          first: "First day",
          last: "Last day",
          day: "Day",
          ...o.words,
        }
      let N = 1,
        days: any = [],
        day0 = 0,
        dated = true,
        lang = "en-GB",
        family: any = "sans-serif",
        s: any = null,
        range: any = [0, 0],
        weekly = false,
        week: any = [],
        mon = 0,
        calm: any = [],
        calmTop = 1,
        hush = false,
        hover: any = null,
        mark: any = o.mark ?? null,
        shown: any = mark ?? 0,
        focus = 0,
        drag: any = null,
        PAD = 20,
        LEFT = 20
      const A = spring(0, 210),
        B = spring(1, 210),
        TOP = spring(1, 120),
        MX = spring(0, 420, 0.86),
        ON = spring(mark == null ? 0 : 1, 300),
        HOLD = spring(0, 300),
        WIDE = spring(196, 300),
        STRIP = o.strip !== false,
        DIP = 72

      /* words for days and numbers */
      const date = (d: any) => new Date(day0 + d * DAY),
        cache: any = {},
        fmt = (k: any, q: any) =>
          cache[lang + k] ||
          (cache[lang + k] = new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...q })),
        three = (w: any) => (/^en/.test(lang) ? w.slice(0, 3) : w),
        month = (d: any) => three(fmt("m", { month: "short" }).format(date(d))),
        said = (d: any, y = 0) =>
          fmt(y ? "y" : "d", { day: "numeric", month: "short", ...(y ? { year: "numeric" } : {}) })
            .formatToParts(date(d))
            .map((p: any) => (p.type === "month" ? three(p.value) : p.value))
            .join("")
      const name = (d: any, y = 0) => (dated ? said(d, y) : String(o.labels[d] ?? "")),
        whole = (d: any) =>
          dated ? `${three(fmt("w", { weekday: "short" }).format(date(d)))} ${said(d)}` : name(d),
        format = (v: any) =>
          o.format
            ? o.format(v)
            : Math.round(v * 100) / 100 === Math.round(v)
              ? Math.round(v).toLocaleString(lang)
              : v.toLocaleString(lang, { maximumFractionDigits: 2 }),
        short = (v: any) =>
          o.short ? o.short(v) : v.toLocaleString(lang, { notation: "compact" }),
        note = (q: any) => (q.count && o.note ? o.note(q.count) : "")
      const FONT = (z: any, w = 500) => `${w} ${z}px ${family}`

      /* numbers */
      const wk = (d: any) => Math.floor((d - mon) / 7),
        val = (d: any) => (weekly ? week[wk(d)] : days[d]),
        much = (q: any) => (q && q.value) || 0,
        top = (a: any, b: any) => {
          let m = 0
          for (let i = Math.max(0, a); i <= Math.min(N - 1, b); i++) m = Math.max(m, much(val(i)))
          return m || 1
        }
      const read = () => {
        days = (o.values || []).map((v: any) =>
          v && typeof v === "object"
            ? { value: v.value ?? null, count: v.count }
            : { value: v ?? null },
        )
        if (!days.length) days = [{ value: null }]
        N = days.length
        dated = !o.labels
        lang = o.lang || "en-GB"
        day0 = Date.parse(o.start || "2026-01-01") || 0
        day0 -= day0 % DAY
        mon = ((8 - date(0).getUTCDay()) % 7) - 7
        week = []
        days.forEach((d: any, i: any) => {
          const w = week[wk(i)] || (week[wk(i)] = { value: null, count: 0 })
          if (d.value != null) w.value = (w.value || 0) + d.value
          w.count += d.count || 0
        })
        // the days below are drawn calm: one very big day may not flatten all the others
        const l = days.map(much).sort((a: any, b: any) => b - a),
          cap = l[Math.floor(N / 45)] || l[0] || 1,
          wide = Math.min(5, N / 74),
          reach = Math.ceil(wide * 2.4)
        calm = days.map((d: any, i: any) => {
          if (wide < 0.8) return Math.min(much(d), cap)
          let t = 0,
            k: any = 0
          for (let j = i - reach; j <= i + reach; j++)
            if (days[j] && days[j].value != null) {
              const w = Math.exp(-(((j - i) / wide) ** 2))
              t += Math.min(much(days[j]), cap) * w
              k += w
            }
          return k ? (t / k) * Math.min(1, k / (wide * 0.6)) : 0
        })
        calmTop = Math.max(...calm) || 1
      }

      /* places */
      const FLOOR = () => (STRIP ? s.H - 100 : s.H - 0.6),
        least = () => Math.min(7, N),
        X = (d: any) => PAD + ((s.W - 2 * PAD) * d) / N,
        CW = () => s.W - LEFT - PAD - 56,
        side = (a: any, b: any) => Math.max(0, (least() - b + a) / 2),
        VA = () => A.v - side(A.v, B.v),
        VB = () => B.v + side(A.v, B.v),
        PX = (d: any) => LEFT + (CW() * (d - VA() + 0.5)) / (VB() - VA()),
        unX = (x: any) => VA() + ((x - LEFT) * (VB() - VA())) / CW(),
        ROOF = () => Math.min(72, FLOOR() * 0.36),
        ZERO = () => FLOOR() - 30,
        Y = (v: any) => ZERO() - ((ZERO() - ROOF()) * v) / TOP.v,
        small = () => s.W < 900
      // a calm curve through the points, never higher than the numbers
      const curve = (pts: any, p: any) => {
        const n = pts.length
        if (!n) return
        const m = [],
          dx = [],
          sl = []
        for (let i = 0; i < n - 1; i++) {
          dx[i] = pts[i + 1][0] - pts[i][0]
          sl[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]
        }
        m[0] = sl[0] || 0
        m[n - 1] = sl[n - 2] || 0
        for (let i = 1; i < n - 1; i++)
          m[i] =
            sl[i - 1] * sl[i] <= 0
              ? 0
              : (3 * (dx[i - 1] + dx[i])) /
                ((2 * dx[i] + dx[i - 1]) / sl[i - 1] + (dx[i] + 2 * dx[i - 1]) / sl[i])
        p.lineTo(pts[0][0], pts[0][1])
        for (let i = 0; i < n - 1; i++)
          p.bezierCurveTo(
            pts[i][0] + dx[i] / 3,
            pts[i][1] + (m[i] * dx[i]) / 3,
            pts[i + 1][0] - dx[i] / 3,
            pts[i + 1][1] - (m[i + 1] * dx[i]) / 3,
            pts[i + 1][0],
            pts[i + 1][1],
          )
      }

      read()
      range = o.range ? [cl(o.range[0], 0, N - 1), cl(o.range[1], 0, N - 1)] : [0, N - 1]
      weekly = dated && range[1] - range[0] > 120
      A.jump(range[0])
      B.jump(range[1] + 1)
      TOP.jump(top(range[0], range[1]))
      el.classList.add("light-chart")
      if (el.hasAttribute("aria-label") && !el.hasAttribute("role"))
        el.setAttribute("role", "group")
      s = surface(
        el,
        (x: any, W0: any, _: any, t: any, me: any) => {
          s = me
          PAD = small() ? Math.min(20, o.pad ?? 20) : (o.pad ?? 20)
          LEFT = small() ? PAD : (o.left ?? PAD)
          x.direction = "ltr"
          x.textBaseline = "alphabetic"
          const F = FLOOR(),
            E = F + DIP,
            a = X(A.v),
            b = X(B.v),
            h = HOLD.v,
            m = (a + b) / 2,
            w = (b - a) / 2,
            cut = new Path2D(),
            floor = c(t.hair)
          if (STRIP) {
            // the band of all days is solid, the chosen days are cut out of it
            cut.moveTo(0, F)
            bay(cut, a - 4, b + 4, F, DIP, 16, 10, 4)
            cut.lineTo(W0, F)
            const band = new Path2D(cut)
            band.lineTo(W0, E)
            band.lineTo(0, E)
            band.closePath()
            x.fillStyle = c(t.sheet)
            x.fill(band)
            const hills = new Path2D()
            hills.moveTo(X(0), E)
            curve(
              calm.map((v: any, i: any) => [X(i + 0.5), E - (56 * v) / calmTop]),
              hills,
            )
            hills.lineTo(X(N), E)
            hills.closePath()
            x.save()
            x.clip(band)
            print(x, hills, (q: any) => {
              q.fillStyle = ramp(
                q,
                [0, E - 58],
                [0, E],
                [
                  [0, t.w ? t.line : t.rest, 1],
                  [1, t.line, t.w ? 0.4 : 0.3],
                ],
              )
              q.fillRect(0, E - 70, W0, 70)
            })
            x.restore()
            // inside: the days are solid light, it leaves upward through the opening
            const hole = new Path2D(cut)
            hole.lineTo(W0, 0)
            hole.lineTo(0, 0)
            hole.closePath()
            print(x, hole, (q: any) => {
              const r = Math.min(230, 90 + w * 0.9),
                far = mix(1, 0.5, sm((w - 60) / 400))
              q.save()
              q.translate(m, E + 2)
              q.scale(w + 30 + r * 0.6, mix(166, 120, sm((w - 60) / 400)) + 14 * h)
              const z = q.createRadialGradient(0, 0, 0, 0, 0, 1)
              for (const [u, v, k] of [
                [0, t.w ? t.body : t.hot, 1],
                [0.4, t.body, 0.95],
                [0.66, t.deep, t.w ? 0.36 : 0.6],
                [1, t.deep, 0],
              ])
                z.addColorStop(u, c(v, k * far))
              q.fillStyle = z
              q.fillRect(-1, -1, 2, 1.1)
              q.restore()
            })
            x.save()
            x.clip(hole)
            x.clip(hills)
            x.fillStyle = ramp(
              x,
              [0, E - 58],
              [0, E],
              [
                [0, t.body],
                [1, t.hot],
              ],
            )
            x.fillRect(a - 6, E - 70, b - a + 12, 70)
            x.restore()
          }
          // the numbers, day by day
          const pts: any = []
          if (weekly)
            week.forEach((q: any, k: any) => {
              if (q.value != null) pts.push([PX(mon + 7 * k + 3), Y(q.value)])
            })
          else
            for (let i = Math.max(0, Math.floor(VA()) - 2); i < Math.min(N, VB() + 2); i++)
              if (days[i].value != null) pts.push([PX(i), Y(days[i].value)])
          if (pts.length) {
            const plot = (from: any, to: any, how: any) => {
              if (to - from < 1) return
              const ln = new Path2D(),
                ar = new Path2D()
              x.save()
              x.globalAlpha = how
              const box = new Path2D()
              box.rect(from, 0, to - from, F)
              x.clip(box)
              ln.moveTo(pts[0][0], pts[0][1])
              curve(pts, ln)
              ar.moveTo(pts[0][0], F - 28)
              curve(pts, ar)
              ar.lineTo(pts.at(-1)[0], F - 28)
              ar.closePath()
              print(x, ar, (q: any) => {
                q.fillStyle = ramp(
                  q,
                  [0, ROOF() - 12],
                  [0, F - 28],
                  [
                    [0, t.w ? t.line : t.rest, 0.8],
                    [0.5, t.line, 0.46],
                    [1, t.line, 0.04],
                  ],
                )
                q.fillRect(0, 0, W0, F)
              })
              stroke(
                x,
                ln,
                ramp(
                  x,
                  [LEFT, 0],
                  [LEFT + CW(), 0],
                  [
                    [0, t.word, 0.25],
                    [0.03, t.word, 1],
                    [0.97, t.word, 1],
                    [1, t.word, 0.25],
                  ],
                ),
                1.7,
              )
              if (weekly || CW() / (VB() - VA()) > 7) {
                x.fillStyle = c(t.word)
                for (const [a, b] of pts) {
                  x.beginPath()
                  x.arc(a, b, 2.1, 0, 7)
                  x.fill()
                }
              }
              x.restore()
            }
            const o1 = PX(A.v - 0.5),
              o2 = PX(B.v - 0.5),
              some = pts.some((p: any) => p[0] > o1 && p[0] < o2)
            if (o1 < LEFT + 1 && some) plot(LEFT, LEFT + CW(), 1)
            else {
              plot(LEFT, o1, 0.4)
              plot(o1, o2, some ? 1 : 0.4)
              plot(o2, LEFT + CW(), 0.4)
            }
          }
          // how much: two or three quiet marks
          x.font = FONT(13)
          x.textAlign = "right"
          const ten = 10 ** (Math.floor(Math.log10(TOP.v)) - 1),
            step: any = [1, 2, 5, 10, 20, 50].map((v) => v * ten).find((v) => TOP.v / v < 3.2)
          for (let v = step; v < TOP.v * 0.98; v += step) {
            const y = Math.round(Y(v)) + 0.5
            x.fillStyle = c(t.hair, 0.55)
            x.fillRect(LEFT, y, CW(), 1)
            x.fillStyle = c(t.soft)
            x.fillText(short(+v.toPrecision(3)), W0 - PAD, y + 4)
          }
          // the days that are open, on the floor
          x.textAlign = "center"
          const from = Math.max(0, Math.ceil(VA())),
            gap = CW() / (VB() - VA()),
            seen: any = []
          const tick = (z: any, word: any) => {
            x.fillStyle = c(t.line)
            x.fillRect(z - 0.5, F - 6, 1, 6)
            if (
              ON.v > 0.5 &&
              Math.abs(z - MX.v) <
                (x.measureText(name(shown)).width + x.measureText(word).width) / 2 + 9
            )
              return
            x.fillStyle = c(t.soft)
            x.fillText(word, z, F - 12)
          }
          if (dated) {
            const step_ = [1, 2, 7, 14].find((k) => gap * k > 40) || 0
            for (let d = from; d < Math.min(N, VB()); d++) {
              const k: any = date(d).getUTCDate(),
                z = PX(d)
              if (
                !(step_
                  ? step_ === 7
                    ? [1, 7, 14, 21, 28].includes(k)
                    : step_ === 14
                      ? [1, 15].includes(k)
                      : (d - from) % step_ === 0
                  : k === 1) ||
                z < LEFT + 8 ||
                z > LEFT + CW() - 8 ||
                (seen.length && z - seen.at(-1) < 38)
              )
                continue
              seen.push(z)
              tick(z, !step_ ? month(d) : seen.length === 1 || k === 1 ? said(d) : k)
            }
          } else {
            let wide = 0
            for (let d = from; d < Math.min(N, VB()); d++)
              wide = Math.max(wide, x.measureText(name(d)).width)
            const each = Math.max(1, Math.ceil((wide + 14) / gap))
            for (let d = from; d < Math.min(N, VB()); d += each) {
              const z = PX(d)
              if (z > LEFT + 8 && z < LEFT + CW() - 4) tick(z, name(d))
            }
          }
          if (STRIP) {
            x.textAlign = "center"
            const part = calm.slice(Math.max(0, Math.round(A.v)), Math.round(B.v))
            if (b - a > 74 && (56 * Math.min(...part)) / calmTop > 24) {
              x.fillStyle = c(t.ink)
              x.font = FONT(15, 640)
              const word = dated
                ? W.days(Math.round(B.v - A.v))
                : `${name(Math.round(A.v))} – ${name(Math.round(B.v) - 1)}`
              if (x.measureText(word).width < b - a - 16) x.fillText(word, m, E - 10)
            }
            // the line: across the page, down around the chosen days and on
            const z = b - a + 520
            stroke(
              x,
              cut,
              ramp(
                x,
                [a - 260, 0],
                [b + 260, 0],
                [
                  [0, t.hair],
                  [220 / z, t.line],
                  [260 / z, t.body],
                  [1 - 260 / z, t.body],
                  [1 - 220 / z, t.line],
                  [1, t.hair],
                ],
              ),
              1.3,
            )
            x.fillStyle = c(t.hair)
            x.fillRect(0, E, W0, 1)
            web(x, a, E + 0.5, 7, c(t.body), [0, 1, 0, 1])
            web(x, b, E + 0.5, 7, c(t.body), [0, 1, 0, 1])
            // months stand on the lower line, each on its first day
            x.font = FONT(13)
            x.textAlign = "left"
            const word = (z: any, on: any, w: any) => {
                x.fillStyle = c(t.hair)
                x.fillRect(z, E, 1, 7)
                if (w) {
                  x.fillStyle = c(on ? t.word : t.soft)
                  x.fillText(w, z + 7, E + 19)
                }
              },
              pix = (s.W - 2 * PAD) / N
            if (dated) {
              const f = date(0),
                first: any = [],
                y0 = f.getUTCFullYear(),
                m0 = f.getUTCMonth()
              for (let k: any = 0; ; k++) {
                const d = Math.round((Date.UTC(y0, m0 + k, 1) - day0) / DAY)
                first.push(Math.max(0, d))
                if (d >= N) break
              }
              const wide = pix * 30
              first.forEach((d: any, k: any) => {
                if (d >= N) return
                const next = Math.min(N, first[k + 1] ?? N),
                  jan = !k || date(d).getUTCMonth() === 0,
                  room = X(next) - X(d),
                  long = month(d) + (jan ? " " + date(d).getUTCFullYear() : "")
                let w =
                  wide >= 64
                    ? long
                    : wide >= 36
                      ? month(d)
                      : wide >= 14
                        ? month(d)[0]
                        : jan && k
                          ? String(date(d).getUTCFullYear())
                          : ""
                if (wide >= 14 && x.measureText(w).width > room - 9)
                  w = x.measureText(month(d)).width < room - 9 ? month(d) : ""
                if (wide >= 14 || w) word(X(d), d < B.v && next > A.v, w)
              })
            } else {
              let wide = 0
              for (let d = 0; d < N; d++) wide = Math.max(wide, x.measureText(name(d)).width)
              const each = Math.max(1, Math.ceil((wide + 16) / pix))
              for (let d = 0; d < N; d += each) word(X(d), d < B.v && d + 1 > A.v, name(d))
            }
            if (focus === 1 || focus === 2) {
              const p = new Path2D(),
                f = focus === 1 ? a - 4 : b + 4
              p.moveTo(f, F + 16)
              p.lineTo(f, E - 10)
              stroke(x, p, c(t.word), 3)
            }
          } else {
            x.fillStyle = floor
            x.fillRect(0, F, W0, 1)
          }
          // the reading hangs from the line above, on the day it speaks about
          const gaps = o.gaps ? o.gaps() : []
          if (ON.v > 0.01 && MX.v > -99) {
            const q = val(shown),
              xx = cl(MX.v, 20, W0 - 20),
              hh = 56 * ON.v,
              l = cl(xx - WIDE.v / 2, Math.min(20, LEFT), Math.max(20, W0 - 24 - WIDE.v)),
              p = new Path2D(),
              lit = hover != null,
              hue = lit ? t.body : t.line,
              up = (1 - ON.v) * 30
            p.moveTo(0, 0.6)
            bay(p, l, l + WIDE.v, 0.6, hh, 16, 12, 4)
            p.lineTo(W0, 0.6)
            const f = new Path2D(p)
            f.closePath()
            x.fillStyle = c(t.sheet)
            x.fill(f)
            const has = q && q.value != null,
              y = has ? Y(q.value) : F
            x.fillStyle = ramp(
              x,
              [0, hh],
              [0, F],
              [
                [0, hue, 0.9],
                [1, hue, 0.35],
              ],
            )
            x.fillRect(xx - 0.5, hh, 1, Math.max(0, F - 28 - hh))
            x.save()
            x.globalAlpha = ON.v
            x.font = FONT(13, 600)
            x.textAlign = "center"
            x.fillStyle = c(t.word)
            const below = name(shown),
              half = x.measureText(below).width / 2
            x.fillText(
              below,
              cl(xx, LEFT + Math.max(14, half - PAD + 2), W0 - Math.max(PAD + 70, half + 4)),
              F - 12,
            )
            x.restore()
            web(x, xx, F, 7, c(hue), [1, 1, 0, 1])
            web(x, xx, hh + 0.6, 7, c(hue), [0, 1, 1, 1])
            if (has) {
              x.fillStyle = c(t.page)
              x.beginPath()
              x.arc(xx, y, 9, 0, 7)
              x.fill()
              x.fillStyle = c(lit ? t.body : t.word)
              x.beginPath()
              x.arc(xx, y, 5, 0, 7)
              x.fill()
            }
            stroke(
              x,
              p,
              focus === 3
                ? c(t.word)
                : ramp(
                    x,
                    [l - 200, 0],
                    [l + WIDE.v + 200, 0],
                    [
                      [0, t.hair],
                      [0.3, hue],
                      [0.7, hue],
                      [1, t.hair],
                    ],
                  ),
              focus === 3 ? 2.4 : 1.2,
            )
            // a tab stands right above it: the line goes on over the top, so the tab keeps its floor
            for (const g of gaps) if (g) g.floor = under(g, l - 24, l + WIDE.v + 24) * sm(ON.v)
            const roof = Math.max(0, ...gaps.map((g: any) => (g ? g.floor : 0)))
            if (roof) {
              x.globalAlpha = roof
              x.fillStyle = focus === 3 ? c(t.word) : c(hue)
              x.fillRect(l - 15, 0, WIDE.v + 30, 1.2)
              x.globalAlpha = 1
            }
            if (q) {
              x.save()
              x.clip(f)
              x.textAlign = "left"
              x.fillStyle = c(t.soft)
              x.font = FONT(13)
              x.fillText(head(), l + 18, 23 - up)
              x.textAlign = "right"
              x.fillText(note(q), l + WIDE.v - 18, 23 - up)
              x.textAlign = "left"
              x.fillStyle = c(t.word)
              x.font = FONT(17, 620)
              x.fillText(has ? format(q.value) : W.none, l + 18, 44 - up)
              x.restore()
            }
          } else {
            x.fillStyle = c(t.hair)
            x.fillRect(0, 0, W0, 1)
          }
          /* in a column its two ends melt away. as wide as the page it goes to the edge */ if (
            s.W <
            document.documentElement.clientWidth - 8
          ) {
            const k: any = PAD / s.W
            x.save()
            x.globalCompositeOperation = "destination-in"
            x.fillStyle = ramp(
              x,
              [0, 0],
              [s.W, 0],
              [
                [0, [0, 0, 0], 0],
                [k * 0.5, [0, 0, 0], 0.5],
                [k, [0, 0, 0], 1],
                [1 - k, [0, 0, 0], 1],
                [1 - k * 0.5, [0, 0, 0], 0.5],
                [1, [0, 0, 0], 0],
              ],
            )
            x.fillRect(-2, -2, s.W + 4, s.H + 4)
            x.restore()
          }
          for (const g of gaps)
            if (g) {
              const v = g.floor || 0
              if (v < 1) {
                x.save()
                x.globalCompositeOperation = "destination-out"
                x.globalAlpha = 1 - v
                x.fillRect(g[0], 0, g[1] - g[0], 1.6)
                x.restore()
              }
              if (g.stand) g.stand(v)
            }
        },
        { color: o.color },
      )
      s.springs = [A, B, TOP, MX, ON, HOLD, WIDE]
      const face = () => {
        family = getComputedStyle(el).fontFamily || "sans-serif"
      }
      s.again = () => {
        face()
        aim(true)
      }
      face()

      const head = () => (weekly ? W.week(said(Math.max(0, mon + 7 * wk(shown)))) : whole(shown))
      const aim = (jump?: any) => {
        const d = hover ?? mark,
          ok = !hush && d != null && d >= A.to && d < B.to
        ON.to = ok ? 1 : 0
        if (ok) {
          shown = d
          const q = val(d) || {}
          s.x.font = FONT(13)
          const n = note(q),
            one = s.x.measureText(head()).width + (n ? s.x.measureText(n).width + 24 : 0)
          s.x.font = FONT(17, 620)
          WIDE.to = Math.min(
            s.W ? s.W - 44 : 1e4,
            Math.max(
              weekly ? 232 : 196,
              36 + one,
              36 + s.x.measureText(q.value != null ? format(q.value) : W.none).width,
            ),
          )
          const z = side(A.to, B.to),
            at: any =
              LEFT +
              (CW() * ((weekly ? mon + 7 * wk(d) + 3 : d) - A.to + z + 0.5)) / (B.to - A.to + 2 * z)
          if (jump || ON.v < 0.02) {
            MX.jump(at)
            WIDE.jump(WIDE.to)
          } else MX.to = at
        }
        if (hand[2]) {
          const d = hover ?? mark ?? range[0],
            q = val(d)
          hand[2].setAttribute("aria-valuemin", range[0])
          hand[2].setAttribute("aria-valuemax", range[1])
          hand[2].setAttribute("aria-valuenow", d)
          hand[2].setAttribute(
            "aria-valuetext",
            [name(d, 1), q && q.value != null ? format(q.value) : W.none, q && note(q)]
              .filter(Boolean)
              .join(", "),
          )
        }
        s.wake()
      }
      const open = (a: any, b: any, jump?: any, tell?: any) => {
        const n = Math.round(cl(b - a, 0, N - 1))
        a = Math.round(cl(a, 0, N - 1 - n))
        b = a + n
        const news = a !== range[0] || b !== range[1],
          was = weekly
        range = [a, b]
        if (jump) {
          A.jump(a)
          B.jump(b + 1)
        } else {
          A.to = a
          B.to = b + 1
        }
        weekly = dated && b - a > 120
        const z = Math.ceil(side(a, b + 1))
        TOP.to = top(a - z, b + z)
        if (was !== weekly) TOP.jump(TOP.to)
        if (STRIP)
          [a, b].forEach((d, i) => {
            hand[i].setAttribute("aria-valuenow", d)
            hand[i].setAttribute("aria-valuemax", N - 1)
            hand[i].setAttribute("aria-valuetext", name(d, 1))
          })
        aim()
        if (news && tell && o.onChange) o.onChange([...range])
      }
      // real sliders for the keyboard: first day, last day, and the day that is read
      const hand: any = [W.first, W.last, W.day].map((w, i) => {
        if (!STRIP && i < 2) return null
        const n = make("div", "light-chart-hand")
        n.tabIndex = 0
        n.setAttribute("role", "slider")
        n.setAttribute("aria-label", w)
        n.setAttribute("aria-valuemin", 0)
        n.setAttribute("aria-valuemax", N - 1)
        el.append(n)
        n.addEventListener("focus", () => {
          focus = n.matches(":focus-visible") ? i + 1 : 0
          if (i === 2 && focus) {
            hover = cl(mark ?? range[0], range[0], range[1])
            aim()
          }
          s.draw()
        })
        n.addEventListener("blur", () => {
          focus = 0
          if (i === 2) {
            hover = null
            aim()
          }
          s.draw()
        })
        n.addEventListener("keydown", (e: any) => {
          const k: any = by(
              { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -7, PageUp: 7 },
              e.key,
            ),
            end: any = by({ Home: -1e6, End: 1e6 }, e.key)
          if (i === 2 && (e.key === "Enter" || e.key === " ") && hover != null) {
            e.preventDefault()
            if (o.onPick && days[hover].value != null) o.onPick(hover)
            return
          }
          if (!k && !end) return
          e.preventDefault()
          focus = i + 1
          const v = k || end,
            [a, b] = range
          if (i === 2) {
            hover = cl((hover ?? mark ?? a) + (weekly && k ? k * 7 : v), a, b)
            aim()
          } else if (e.shiftKey && k)
            open(a + k * (Math.abs(k) > 1 ? 1 : 7), b + k * (Math.abs(k) > 1 ? 1 : 7), false, true)
          else if (i) open(a, cl(b + v, a, N - 1), false, true)
          else open(cl(a + v, 0, b), b, false, true)
        })
        return n
      })
      const where = (e: any) => {
          const r = el.getBoundingClientRect(),
            z = L.core.zoomed(el, r)
          return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]
        },
        inside = (px: any, py: any) => py < FLOOR() && py > 0 && px > LEFT && px < LEFT + CW(),
        at: any = (px: any) => cl(Math.round(unX(px) - 0.5), Math.ceil(A.v), Math.ceil(B.v) - 1)
      on(el, "pointermove", (e: any) => {
        const [px, py] = where(e),
          F = FLOOR()
        if (drag) {
          const d = ((px - drag.x) / (s.W - 2 * PAD)) * N
          if (drag.k === 0) open(drag.a + d, drag.b + d, true, true)
          if (drag.k === 1) open(cl(drag.a + d, 0, drag.b), drag.b, true, true)
          if (drag.k === 2) open(drag.a, cl(drag.b + d, drag.a, N - 1), true, true)
          return
        }
        if (inside(px, py)) {
          const was = hover
          hover = at(px)
          el.style.cursor = o.onPick ? "pointer" : "default"
          if (was !== hover) aim()
        } else {
          if (hover != null) {
            hover = null
            aim()
          }
          if (!STRIP) return
          const a = X(A.v),
            b = X(B.v)
          el.style.cursor =
            py < F
              ? ""
              : Math.min(Math.abs(px - a), Math.abs(px - b)) < 9
                ? "ew-resize"
                : px > a && px < b
                  ? "grab"
                  : "pointer"
          HOLD.to = py > F && px > a - 9 && px < b + 9 ? 1 : 0
          s.wake()
        }
      })
      on(el, "pointerleave", (e: any) => {
        if (!drag && e.pointerType !== "touch") {
          hover = null
          HOLD.to = 0
          aim()
        }
      })
      on(el, "pointerdown", (e: any) => {
        if (e.button) return
        const [px, py] = where(e)
        if (py < FLOOR()) {
          if (e.pointerType === "touch") {
            hover = inside(px, py) ? at(px) : null
            aim()
          }
          return
        }
        if (!STRIP) return
        const a = X(A.v),
          b = X(B.v),
          room = e.pointerType === "touch" ? 18 : 9,
          near = Math.abs(px - a) < room ? 1 : Math.abs(px - b) < room ? 2 : 0
        if (!near && (px < a || px > b)) {
          const n = range[1] - range[0],
            d = ((px - PAD) / (s.W - 2 * PAD)) * N
          open(d - n / 2, d + n / 2, false, true)
          return
        }
        drag = { x: px, a: range[0], b: range[1], k: near }
        el.setPointerCapture(e.pointerId)
        el.style.cursor = near ? "ew-resize" : "grabbing"
      })
      on(el, "click", (e: any) => {
        const [px, py] = where(e)
        if (hover != null && inside(px, py) && o.onPick && days[hover].value != null)
          o.onPick(hover)
      })
      for (const k of ["pointerup", "pointercancel"])
        on(el, k, () => {
          drag = null
          el.style.cursor = ""
        })
      open(range[0], range[1], true)
      s.draw()
      aim(true)
      s.draw()
      return {
        set(n: any) {
          const { range: r, values, ...rest } = n
          Object.assign(o, rest)
          if (n.words) Object.assign(W, n.words)
          if ("color" in n) s.paint(n.color)
          if ("quiet" in n) hush = !!n.quiet
          if ("mark" in n) mark = n.mark
          if (values || "start" in n || "labels" in n || "lang" in n) {
            if (values) o.values = values
            const all = range[0] === 0 && range[1] === N - 1
            read()
            if (hover != null) hover = Math.min(hover, N - 1)
            if (mark != null) mark = Math.min(mark, N - 1)
            shown = Math.min(shown, N - 1)
            if (!r) {
              if (all) open(0, N - 1)
              else open(range[0], range[1])
            }
          }
          if (r) open(r[0], r[1])
          aim()
          return this
        },
        go: (a: any, b: any) => open(a, b, false, true),
        get range() {
          return [...range]
        },
        draw: () => s.draw(),
        destroy() {
          off.forEach((f: any) => f())
          hand.forEach((n: any) => n && n.remove())
          s.destroy()
        },
      }
    }
  }
  return root.Light.chart
}
