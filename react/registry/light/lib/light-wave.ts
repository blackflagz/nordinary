// Nordinary, MIT licence, (c) 2026 Hamza Atabrour
// Controls that are one flat wave of light. No dependencies. Works on black and on white pages.

import { lightCore, type LightColor } from "@/registry/light/lib/light-engine"

/* eslint-disable @typescript-eslint/no-explicit-any */
export type WaveKind =
  "tabs" | "actions" | "edge" | "arrow" | "pair" | "toggle" | "slider" | "colors"
export type WaveFill = "flow" | "tide" | "solid"
export type WaveOptions = {
  /** A ready-made name or any CSS color. It is shown exactly as given, dark colors too. */
  color?: LightColor
  /** What plays inside: a swell that runs through, standing light that breathes, or nothing. */
  fill?: WaveFill
  /** False keeps the light inside the shape. */
  open?: boolean
  dot?: number
  /** How much it moves when it is pointed at or pressed. Also for a whole part of a page: data-light-motion="off" on any parent. */
  motion?: "bold" | "calm" | "off"
}
export type WaveHandle = {
  set: (options: Record<string, unknown>) => WaveHandle
  sync?: () => void
  destroy: () => void
}

let make: any = null
/** The engine's waves, for pieces that live in their own file. Only in the browser. */
export function waveCore(): any {
  return (make ??= start())
}

/** Draws a wave behind real buttons or inputs. Call it in the browser, after the element is on the page. */
export function createWave(
  kind: WaveKind,
  element: HTMLElement,
  options: Record<string, unknown> = {},
): WaveHandle {
  return waveCore()[kind](element, options)
}

function start() {
  const root: any = { Light: lightCore() }
  {
    const L = root.Light,
      core = L.core,
      calm = L.calm,
      PI = Math.PI,
      on: any = (off: any, el: any, t: any, f: any, o: any) => {
        el.addEventListener(t, f, o)
        off.push(() => el.removeEventListener(t, f, o))
      },
      make = (tag: any, cls: any, html = "") => {
        const n = document.createElement(tag)
        n.className = cls
        n.innerHTML = html
        return n
      }
    const cl = (x: any, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
      sm = (x: any) => ((x = cl(x)), x * x * (3 - 2 * x)),
      mix = (a: any, b: any, t: any) => a + (b - a) * t,
      mx = (a: any, b: any, t: any) => a.map((v: any, i: any) => mix(v, b[i], cl(t))),
      rgb = (a: any, b = a, t = 0) => `rgb(${mx(a, b, t).map(Math.round)})`,
      n255 = (a: any) => a.map((v: any) => v * 255)
    // e: when it counts as arrived
    const spring = (v: any, s = 260, z = 0.94, e = 0.0008) => ({
      v,
      to: v,
      u: 0,
      s,
      z,
      e,
      go(dt: any) {
        if (this.v === this.to && !this.u) return false
        if (calm) {
          this.v = this.to
          this.u = 0
          return true
        }
        const n = Math.max(4, Math.ceil(dt / 0.01)),
          h = dt / n
        for (let i = 0; i < n; i++) {
          this.u += ((this.to - this.v) * this.s - this.u * 2 * Math.sqrt(this.s) * this.z) * h
          this.v += this.u * h
        }
        if (Math.abs(this.to - this.v) < this.e && Math.abs(this.u) < this.e * 12)
          this.jump(this.to)
        return true
      },
      jump(v: any) {
        this.v = this.to = v
        this.u = 0
      },
    })

    /* ---------- shapes: straight cuts and true circles only ---------- */
    // the wave: thin and low, one big circle up into the body, sharp corner, thin and high after it. lines get thinner as they leave
    const wave = (W: any, a: any, b: any, h: any, s: any, R: any, near = 2.6, far = 1) => {
      const p = new Path2D(),
        k = near / h
      p.moveTo(0, h)
      p.lineTo(0, h - far)
      if (a > 4) p.arcTo(a + s * k, h - near, a + s, 0, Math.min(R, a * 1.3))
      else p.lineTo(a, h)
      p.arcTo(a + s, 0, W, 0, 1.6)
      const e = Math.max(W, b + s)
      p.lineTo(e, 0)
      if (W - b - s > 4) {
        p.lineTo(W, far)
        p.arcTo(b + s * (1 - k), near, b, h, Math.min(R, (W - b - s) * 1.3))
      }
      p.arcTo(b, h, 0, h, 1.6)
      p.closePath()
      return p
    }
    // the crest: two true circles that touch lift a hairline to full height, then the line leaves high. A = how high
    const crest = (xe: any, m: any, W: any, A: any, H: any, s: any, tail = true) => {
      const p = new Path2D(),
        f = 1.1,
        l = Math.max(A * 1.25, Math.min(xe, 300)),
        x0: any = xe - l,
        h = Math.max(0.01, A - f),
        R = (l * l + h * h) / (2 * h),
        q = 2 * Math.atan(h / l),
        r1 = R * 0.84,
        r2 = R * 0.16,
        y = H - A,
        b = xe + m,
        sl = (s * A) / H,
        t = Math.min(2.6, A * 0.45)
      p.moveTo(Math.min(0, x0), H)
      p.lineTo(Math.min(0, x0), H - f)
      p.arc(x0, H - f - r1, r1, PI / 2, PI / 2 - q, true)
      p.arc(xe, y + r2, r2, -PI / 2 - q, -PI / 2)
      if (tail && W - b - sl > 4) {
        p.lineTo(W, y)
        p.lineTo(W, y + f)
        p.arcTo(b + sl * (1 - t / A), y + t, b, H, Math.min(A * 0.62, (W - b - sl) * 1.2))
      } else p.arcTo(b + sl, y, b, H, 1.6)
      p.arcTo(b, H, 0, H, 1.6)
      p.closePath()
      return p
    }
    // a slice of moon: two circles through the same two points, razor thin at both ends
    const moon = (x: any, y: any, k: any, out: any, inn: any) => {
      const p = new Path2D(),
        c: any = (g: any, back: any) => {
          const r = (k * k + g * g) / (2 * g),
            w = Math.asin(Math.min(1, k / r)) * (g > k ? -1 : 1),
            z = g > k ? PI + w : w
          p.arc(x + g - r, y, r, back ? z : -z, back ? -z : z, !!back)
        }
      c(out)
      c(inn, 1)
      p.closePath()
      return p
    }
    const horn = () => {
      const p = new Path2D(),
        r = 11.56,
        q = Math.asin(11 / r)
      p.moveTo(0, 13.5)
      p.lineTo(4, 13.5)
      p.arc(4, 13.5 - r, r, PI / 2, PI / 2 - q, true)
      p.quadraticCurveTo(12.6, 17.5, 15, 29.5)
      p.arc(4, 21.5 + r, r, -PI / 2 + q, -PI / 2, true)
      p.lineTo(0, 21.5)
      p.closePath()
      return p
    }
    const swept = (x0: any, x: any, y: any, a: any, d: any, w = 0.9) => {
      const p = new Path2D(),
        H = a - w,
        T = 1.95,
        r = H / (1 - Math.cos(T)),
        b = x - a * 2.05 * d,
        cx = b - r * Math.sin(T) * d,
        q = PI / 2
      p.moveTo(x0, y - 0.4)
      if (d > 0) p.arc(cx, y - w - r, r, q, q - T, true)
      else p.arc(cx, y - w - r, r, q, q + T)
      p.lineTo(x, y)
      p.lineTo(b, y + a)
      if (d > 0) p.arc(cx, y + w + r, r, -q + T, -q, true)
      else p.arc(cx, y + w + r, r, -q - T, -q)
      p.lineTo(x0, y + 0.4)
      p.closePath()
      return p
    }

    /* ---------- color: one choice in, the whole light out ---------- */
    const SILVER = [214, 218, 223],
      WHITE = [255, 255, 255],
      BLACK = [5, 5, 5]
    // a dark page and a bright page. rest: things that wait. off: a switch that is off
    const PAGE = [
      {
        page: BLACK,
        word: [244, 245, 246],
        soft: [164, 168, 174],
        line: [52, 57, 64],
        track: [92, 98, 106],
        rest: SILVER,
        high: WHITE,
        off: [112, 118, 126],
        off2: [146, 152, 160],
      },
      {
        page: WHITE,
        word: [12, 14, 18],
        soft: [92, 98, 106],
        line: [206, 210, 216],
        track: [142, 148, 156],
        rest: [62, 67, 75],
        high: [16, 18, 23],
        off: [186, 190, 197],
        off2: [158, 164, 172],
      },
    ]
    const lin = (v: any) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
      lum = (c: any) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]),
      ratio = (a: any, b: any) => {
        const x: any = lum(a),
          y = lum(b)
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
      }
    // from a toward b, only as far as the light allows: at most, or at least, this bright
    const upTo = (a: any, b: any, max: any) => {
        let t = 1
        while (t > 0 && lum(mx(a, b, t)) > max) t -= 0.02
        return mx(a, b, t)
      },
      until = (a: any, b: any, ok: any) => {
        let t = 0
        while (t < 1 && !ok(mx(a, b, t))) t += 0.02
        return mx(a, b, t)
      }
    /* the shape is exactly the color that was asked for, dark or bright. words turn white on dark colors. what plays inside always stays on the side where the words can be read.
   edge: when the color is too close to the page, a fine line of the same color, brighter on black and deeper on white, keeps the shape visible */
    const themes = new Map(),
      theme = (v: any, g: any) => {
        const id = [v, g.w, g.page].join()
        if (!themes.has(id)) {
          if (themes.size > 240) themes.clear()
          themes.set(id, theme_(v, g.w, g.page))
        }
        return themes.get(id)
      }
    const theme_ = (v: any, w: any, pg: any) => {
      const S = v === "silver"
      if (S && !w)
        return {
          body: SILVER,
          core: [226, 229, 233],
          flat: SILVER,
          ink: BLACK,
          dot: WHITE,
          peak: WHITE,
          edge: SILVER,
          rim: 0,
          glow: [WHITE, [190, 195, 202], [133, 137, 143]],
          hot: WHITE,
          far: [133, 137, 143],
          lip: WHITE,
        }
      if (S)
        return {
          body: [40, 44, 51],
          core: [32, 35, 41],
          flat: [40, 44, 51],
          ink: WHITE,
          dot: [92, 98, 108],
          peak: [104, 110, 120],
          edge: [40, 44, 51],
          rim: 0,
          glow: [
            [120, 126, 134],
            [150, 156, 164],
            [190, 195, 202],
          ],
          hot: [14, 16, 20],
          far: [86, 92, 102],
          lip: [40, 44, 51],
        }
      const c: any = L.color(v),
        f = L.colors[v] ? n255(c.fill) : n255(core.exact(v)),
        h = n255(c.hot),
        d = n255(c.deep),
        l = lum(f),
        top = Math.max(...f),
        grey = top - Math.min(...f) < 14,
        vivid = grey ? [196, 201, 208] : f.map((x: any) => (x * 255) / top),
        dark = l < 0.182
      const low = grey ? f.map((x: any) => x * 0.4) : d.map((x: any) => x * 0.8),
        deep = (k: any) => {
          let t = 1
          while (t > 0 && lum(mx(f, low, t)) < k) t -= 0.02
          return mx(f, low, t)
        },
        down = !dark && l > 0.72 // a bright color plays with brighter light on every page, so it is the same color on white as on black. on white that light stops before it is white, or the shape would look like it has a hole
      const K = Math.min(0.172, 0.055 + l * 1.4),
        dot = dark
          ? l > 0.1
            ? f.map((x: any) => x * 0.5)
            : upTo(upTo(f, vivid, K), WHITE, K)
          : down
            ? deep(Math.max(0.25, l * 0.58))
            : mx(h, WHITE, w ? 0.05 : 0.45),
        peak = dark ? dot : down ? deep(Math.max(0.21, l * 0.5)) : w ? mx(h, WHITE, 0.22) : WHITE,
        core_ = dark ? mx(f, dot, 0.22) : mx(f, h, 0.5)
      const ok = (c: any) => ratio(c, pg) >= (w && !dark ? 2 : 3),
        edge = ok(f)
          ? f
          : w
            ? until(until(f, d, ok), [0, 0, 0], ok)
            : until(until(f, vivid, ok), WHITE, ok),
        rim = cl((3.25 - ratio(f, pg)) / 0.25)
      const glow =
        w && dark
          ? ((g) => [g, g, mx(g, WHITE, 0.25)])(mx(f, vivid, 0.7))
          : dark
            ? [mx(vivid, WHITE, 0.35), vivid, vivid.map((x: any) => x * 0.8)]
            : w
              ? [h, f, mx(d, f, 0.55)]
              : v === "ice"
                ? [
                    [143, 220, 255],
                    [27, 155, 255],
                    [5, 100, 238],
                  ]
                : [h, mx(f, d, 0.35), d] // on white the far light keeps more of the color itself: a pale deep blue would look violet there
      const lit = dark ? upTo(upTo(f, vivid, 0.3), WHITE, 0.3) : h,
        hot = w && dark ? mx(f, vivid, 0.3) : lit,
        far = dark ? (w ? vivid : vivid.map((x: any) => x * 0.8)) : w ? mx(d, f, 0.55) : d,
        lip = w ? f : mx(lit, WHITE, 0.5)
      return {
        body: f,
        core: core_,
        flat: f,
        ink: dark ? WHITE : BLACK,
        dot,
        peak,
        edge,
        rim,
        glow,
        hot,
        far,
        lip,
      }
    }
    const lerp = (a: any, b: any, t: any) => {
      const o: any = {}
      for (const k in b)
        o[k] =
          k === "rim"
            ? mix(a.rim, b.rim, t)
            : k === "glow"
              ? a.glow.map((g: any, i: any) => mx(g, b.glow[i], t))
              : mx(a[k], b[k], t)
      return o
    }
    // what is behind it. a grey page moves the thin lines with it
    const behind = (el: any) => {
      const page = core.ground(el).map((v: any) => Math.round(v * 255)),
        w = lum(page) > 0.18 ? 1 : 0,
        g = PAGE[w],
        near = (c: any) => c.map((v: any, i: any) => cl(v + (page[i] - g.page[i]) * 0.8, 0, 255))
      return {
        ...g,
        page,
        w,
        line: near(g.line),
        track: near(g.track),
        soft: until(g.soft, g.word, (c: any) => ratio(c, page) >= 4.5),
      }
    }

    /* ---------- light: soft round dots on a turned grid that grow until they melt together ---------- */
    const PRINT = `
float rnd(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float print(vec2 f,float dots){const float R=.70710678;mat2 M=mat2(R,-R,R,R);vec2 rf=M*(f-.5),id=floor(rf/cell),q=(rf-(id+.5)*cell)/cell,ct=((id+.5)*cell)*M+.5;
 float P=light((f-o)/dpr),C=clamp(light((ct-o)/dpr),P*.55,P*1.7),melt=smoothstep(.1,.95,C),s=mix(.215,.46,sqrt(melt));
 float l=mix(P,C*exp(-dot(q,q)/(2.*s*s))/(6.2832*s*s),dots*mix(1.,.25,melt));return l+(rnd(floor(f)+.5)+rnd(floor(f)+91.5)-1.)*(.004+.02*sqrt(max(P,0.))*(1.-.6*melt));}`
    /* the light at the open side. way 0: down. way 2 or -2: behind an arrowhead that points left or right. the body has a missing edge and turns into its own light there.
   g = left and right end of the open side, top, bottom. n = lean, reach, how wide the ends are soft, how far inside it starts */
    const SPILL = `precision highp float;varying vec2 v;uniform vec2 px,o,at;uniform float cell,dpr,way,b,k,sw,T;uniform vec4 g,n,h;uniform vec3 hot,far;float on,dt,ins;
float prof(float e){return 1.15*(.68*exp(-1.35*e*e)+.32*exp(-1.1*e));}
float light(vec2 p){float H=g.w-g.z,Y=(p.y-g.z)/H,grow=mix(.84,1.14,b);
 if(way==0.){/* the light goes on along the shape's own two edges: the curve on the left, the slant on the right. both start exactly at the shape, so no gap */
  float t=Y-1.,d=max(t,0.),xl=g.x-n.x*t-H*.35*d*d,xr=g.y-n.x*t-H*.2*d*d,u=clamp((p.x-xl)/max(xr-xl,1.),0.,1.),sl=n.z+H*.4*d*grow,sr=.5+H*.45*d*grow,m=(mod(u-T+.65,1.3)-.65)/.3;
  float side=max(max(p.x-xr+sr*.8,0.)/sr*step(-2.6/H,t),max(xl-p.x+sl*.5,0.)/sl),sm=.1*u*(1.-u)-.05+.03*b;dt=smoothstep(-.02,.35,t);ins=1.-smoothstep(-.04,.12,t);on=smoothstep(-.38,0.,t);
  return prof(length(vec2(side,max(t-sm,0.)/(n.y*grow*mix(.8,1.05,u)*mix(1.,.84+.36*exp(-m*m),sw)*clamp(1.+.55*h.w+.95*h.z*exp(-pow((abs(p.x-h.x)-h.y)/24.,2.)),.6,1.8)))));}
 /* behind an arrowhead: the distance to the head's own two curves (same circles as swept), so it starts on them from point to point */
 float a=H*.5,w=n.x,r=(a-w)/1.3702,v=abs(p.y-g.z-a),z=v-w-r,s=way>0.?p.x-g.y:g.x-p.x,d=s-(r*.929-sqrt(max(r*r-z*z,0.)))*step(v,a)*smoothstep(-7.,2.5,s),c=max(s,0.),sf=.7+.4*c;
 dt=smoothstep(-.02,.35,d/H);ins=1.-smoothstep(-.04,.12,d/H);on=smoothstep(-n.w,0.,d)*(1.-(1.-smoothstep(w,w+1.2,v))*smoothstep(r*.929-7.,r*.929,s));
 return prof(length(vec2(max(v-a+.45*c+sf*.8,0.)/sf,max(d+.15*H,0.)/(H*n.y*grow*clamp(1.+.6*h.w,.6,1.7)))));}${PRINT}
void main(){vec2 f=vec2(v.x,1.-v.y)*px+at;light((f-o)/dpr);float a=on,z=ins,l=print(f,.85*dt),q=smoothstep(0.,1.1,l),al=q*a*k;gl_FragColor=vec4(mix(far,hot,max(q*q,z))*al,al);}`
    /* what plays inside. flow: one long swell runs through the shape, the way it points. tide: light stands in the shape like water and breathes.
   around words, and where the shape is thinner than a dot, the dots melt into a plain tint, so words stay clean and thin lines never look dashed */
    const PLAY = `precision highp float;varying vec2 v;uniform vec2 px,S,o,at;uniform float t,b,cell,dpr;uniform vec4 z,q,h;uniform vec3 m,c1,c2;
float light(vec2 P){float L=max(z.y-z.x,70.),s=(P.x+(P.y-S.y*.5)*.42-z.x)/L,e=(mod(s-t+.65,1.3)-.65)/.27,w=exp(-e*e);
 float y=1.-P.y/S.y,lv=mix(.16,.60,b)+.15*sin(s*3.6-t*6.2832/1.3),td=smoothstep(lv+.46,lv-.26,y);
 float d=length((P-h.xy)*vec2(1.,1.2))-h.z,ring=h.w*(exp(-d*d/360.)+.45*exp(-d*d/3600.)*step(d,0.));
 return clamp((w*m.x+td*m.y)*m.z*(1.-.35*h.w)+ring*1.15,0.,1.)*smoothstep(-30.,-4.,P.x-z.x)*smoothstep(30.,4.,P.x-z.y);}${PRINT}
void main(){vec2 f=vec2(v.x,1.-v.y)*px+at,P=(f-o)/dpr;float near=exp(-pow(length((P-q.xy)/q.zw),4.)),thin=max(smoothstep(z.z+14.,z.z-6.,P.x),smoothstep(z.w-6.,z.w+14.,P.x)),a=clamp(print(f,.9*(1.-max(near,thin))),0.,1.);gl_FragColor=vec4(mix(c1,c2,a)*a,a);}`
    const sheet = (n: any, f: any) => {
      const c: any = document.createElement("canvas"),
        x: any = core.flat2d(c),
        im = x.createImageData(n, n)
      c.width = c.height = n
      for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) im.data.set(f(i, y), (y * n + i) * 4)
      x.putImageData(im, 0, 0)
      return c
    }
    const tiles: any = {},
      tile = (n: any) =>
        tiles[n] ||
        (tiles[n] = sheet(n, (x: any, y: any) => {
          let g = 0
          for (const [a, b] of [
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1],
            [0.5, 0.5],
          ]) {
            const u = (x + 0.5) / n - a,
              v = (y + 0.5) / n - b
            g += Math.exp(-(u * u + v * v) / 0.036)
          }
          return [255, 255, 255, 255 * Math.min(1, 0.16 + 0.84 * g)]
        }))
    let grain: any = null,
      pad: any = null
    const GRAIN = () =>
      grain ||
      (grain = sheet(128, () => {
        const v = Math.random() < 0.5 ? 0 : 255
        return [v, v, v, Math.random() * 5]
      }))
    // shared drawing sheets for the soft glow. they grow to the largest control and stay. every call gives back a clean corner of w x h
    const FAR = 46,
      pad_ = (i: any, w: any, h: any) => {
        if (!pad) {
          pad = [0, 1, 2, 3, 4].map(() => {
            const c: any = document.createElement("canvas")
            c.width = c.height = 1
            return core.flat2d(c)
          })
          pad.soft = "filter" in pad[0]
        }
        const x: any = pad[i],
          c: any = x.canvas
        w = Math.ceil(w) + 1
        h = Math.ceil(h) + 1
        if (c.width < w || c.height < h) {
          c.width = Math.max(c.width, w)
          c.height = Math.max(c.height, h)
        }
        x.setTransform(1, 0, 0, 1, 0, 0)
        x.globalAlpha = 1
        x.globalCompositeOperation = "source-over"
        x.clearRect(0, 0, w, h)
        return x
      }

    /* ---------- time: what flows is drawn about twenty times a second, one timer for all of them. what stands still is not drawn at all ---------- */
    // a machine that cannot keep up with that gets a still wave, and is asked again later, each time after a longer while
    let line_: any = null
    const together = (list: any) => {
      if (!core.GECKO && !core.soft()) {
        for (const p of list) p.step(core.now())
        return
      }
      line_ = []
      for (const p of list) p.step(core.now())
      const l: any = line_,
        jobs = l.map((p: any) => p.ahead())
      line_ = null
      const on_ = core.batch(jobs.flat())
      l.forEach((p: any, i: any) => p.play(jobs[i], on_))
    }
    const drift = new Set<any>()
    let timer = 0,
      asked = 0,
      before = 0,
      late = 0,
      nap = false,
      rest = 2e4
    const doze = () => {
      nap = true
      late = 0
      for (const p of [...drift]) p.step(core.now())
      setTimeout(() => {
        nap = false
        core.wake()
      }, rest)
      rest = Math.min(rest * 4, 3e5)
    }
    const beat = () => {
      const go: any = drift.size > 0 && !document.hidden
      if (go && !timer)
        timer = window.setInterval(() => {
          if (!asked)
            asked = window.requestAnimationFrame(() => {
              const t = performance.now(),
                gap = t - before
              before = t
              late = gap > 84 && gap < 1500 ? late + 1 : Math.max(0, late - 2)
              if (late > 9) {
                asked = 0
                return doze()
              }
              const list = [...drift],
                some = (i: any) => together(list.filter((p, n) => n % 2 === i && drift.has(p)))
              if (list.length < 4) {
                asked = 0
                together(list)
                return
              }
              some(0)
              asked = window.requestAnimationFrame(() => {
                asked = 0
                some(1)
              })
            })
        }, 50) /* many at once: half of them now, half in the next picture, so no picture is late */
      else if (!go && timer) {
        clearInterval(timer)
        timer = 0
      }
    }
    document.addEventListener("visibilitychange", beat)

    const UP = 56,
      DOWN = 64,
      SIDE = 60,
      PHASE = 110
    let count = 0
    /* one control: a canvas behind the real buttons. unit = the height the shapes are drawn for, a taller element makes everything bigger.
   draw(c) paints with c.W, c.H, c.b (breath) and says true when it is lit. springs: everything that moves */
    function piece(el: any, o: any, unit: any, springs: any, draw: any, more: any = {}) {
      const cv = document.createElement("canvas"),
        x0: any = core.flat2d(cv)
      cv.className = "light-cv"
      cv.setAttribute("aria-hidden", "true")
      el.classList.add("light", "light-wave")
      const two = core.layer(el)
      two.append(cv)
      const up = core.twin(cv),
        ux: any = core.flat2d(up)
      up.style.mixBlendMode = "plus-lighter"
      let low = false,
        geo: any = null,
        w = 0,
        h = 0,
        was = "",
        left0 = 0,
        last = core.now(),
        drawn = 0,
        dirty = true,
        eyed = 0,
        k = 1,
        ox = 0,
        oy = 0,
        d = 1,
        kept: any = null,
        ribbon: any = null,
        rims: any = null,
        keep = false,
        blind = false,
        log: any = [],
        ready: any = null,
        shelf: any = null,
        away = false,
        x: any = x0
      let G: any = behind(el),
        G0 = G,
        G1 = G,
        gt = 1,
        wf = G.w,
        pick = o.color,
        Q0 = theme(pick, G),
        Q1 = Q0,
        Q: any = { ...Q0 },
        qt = 1,
        qd = 0.4,
        hand = false,
        open = o.open === false ? 0 : 1
      const flow = spring(o.fill === "flow" ? 1 : 0, 90, 1),
        tide = spring(o.fill === "tide" ? 1 : 0, 90, 1),
        rush = spring(0, 130, 0.5, 0.004),
        mine: any = [...springs, flow, tide, rush]
      const c: any = {
        el,
        o,
        cv,
        up,
        both: true,
        still: false,
        seen: false,
        W: 0,
        H: unit,
        T: count++ * 0.37,
        v: 0.2,
        b: 0.6,
        live: false,
        more: false,
        calls: 0,
        hx: 0,
        hy: 0,
        hr: 0,
        hk: 0,
        surge: 0,
        flip: false,
      }
      let ht = 9,
        hp = 0
      const LAST = 1.05
      // how much it moves. asked at every touch, so a page can change its mind
      c.how = () =>
        calm
          ? "off"
          : o.motion ||
            (el.closest("[data-light-motion]") || { dataset: {} }).dataset.lightMotion ||
            "bold"
      // a touch at X, Y (in units of the shape). k: how hard
      c.hit = (X: any, Y: any, k = 1) => {
        if (c.how() === "bold") {
          c.hx = X
          c.hy = Y
          hp = k
          ht = 0
          rush.u += 24 * k
        }
        c.go()
      }
      c.spot = (e: any) => {
        const r = el.getBoundingClientRect(),
          u = (h / unit) * core.zoomed(el, r) || 1
        return e && e.clientX !== undefined && e.detail !== 0
          ? [(c.flip ? r.right - e.clientX : e.clientX - r.left) / u, (e.clientY - r.top) / u]
          : null
      }
      // right to left: the whole drawing is mirrored, only words and icons are turned back. everything is counted from the side where reading starts
      c.span = (n: any, e: any, z: any) => {
        const r = n.getBoundingClientRect()
        return c.flip
          ? [(e.right - r.right) / z, (e.right - r.left) / z]
          : [(r.left - e.left) / z, (r.right - e.left) / z]
      }
      const turn = () => {
        const f = rtl(el)
        if (f === c.flip) return false
        c.flip = f
        two.style.transform = f ? "scaleX(-1)" : ""
        was = ""
        return true
      }
      const shade = () => {
        c.Q = Q
        Q.play = cl(Math.max(flow.v, tide.v))
        Q.mid = mx(Q.flat, Q.core, Q.play)
        c.G = G
        c.open_ = open
        c.wf = wf
        c.G0 = G0
        c.G1 = G1
        c.gt = gt
      }
      const rouse = () => {
        if (c.still) core.stir(c)
        if (drift.delete(c)) beat()
      }
      c.eye = () => {
        eyed = core.now()
        if (rtl(el) !== c.flip) size()
        const g = behind(el)
        if (g.page.join() === G1.page.join()) return
        G0 = G
        G1 = g
        gt = 0
        away = true
        /* turn at once, together with the page */ if (more.repage) more.repage(c)
        recolor(pick, 0.22)
        c.go()
      }
      const recolor = (v: any, time = 0.4) => {
        const custom: any = (s: any) => !L.colors[s]
        hand = time > 0.3 && custom(v) && custom(pick)
        qd = time
        pick = v
        Q0 = Q
        Q1 = theme(v, G1)
        qt = 0
      } // from one own color to the next = somebody is dragging: follow the hand
      // the picture behind the buttons. low: a weak machine draws it smaller while it moves. it stays exactly where it is
      const grid = () => {
        const { u, d: D, X, Y }: any = geo,
          f = low ? Math.max(1, D / 2) / D : 1,
          W: any = Math.ceil(geo.w * f),
          H: any = Math.ceil(geo.h * f)
        d = D * f
        k = d * u
        c.k = k
        ox = X * f
        oy = Y * f
        cv.style.cssText = `left:${-X / D - el.clientLeft}px;top:${-Y / D - el.clientTop}px;width:${W / d}px;height:${H / d}px`
        const was_ = up.style.opacity
        up.style.cssText = cv.style.cssText + ";mix-blend-mode:plus-lighter"
        up.style.opacity = was_ || "0"
        cv.width = W
        cv.height = H
        c.cell = Math.SQRT2 * Math.max(2, Math.round(((o.dot || 3.2) * d) / Math.SQRT2))
      }
      const size = () => {
        const r = el.getBoundingClientRect()
        left0 = r.left + scrollX
        w = el.offsetWidth
        h = el.offsetHeight
        if (!w || !h) return
        turn()
        const u = h / unit,
          z = core.zoomed(el, r),
          page = document.documentElement.clientWidth,
          le = Math.min(SIDE * u, Math.max(0, r.left + scrollX) / z),
          ri = Math.min(SIDE * u, Math.max(0, page - r.right - scrollX) / z),
          l = c.flip ? ri : le,
          R = c.flip ? le : ri
        d = Math.min((devicePixelRatio || 1) * Math.max(1, z), 3)
        const cs = getComputedStyle(more.words || el),
          font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) / u}px ${cs.fontFamily}`,
          now_ = [w, h, l, R, d, font].join()
        c.font = font
        if (more.measure) more.measure(c, u, now_ !== was)
        if (now_ === was) return
        was = now_
        rouse()
        c.W = w / u
        low = false
        {
          const X = Math.round(l * d),
            Y = Math.round(UP * u * d)
          geo = {
            u,
            d,
            X,
            Y,
            w: X + Math.round((w + R) * d),
            h: Y + Math.round((h + (more.down ?? DOWN) * u) * d),
          }
        }
        grid()
        dirty = true
        if (c.seen) {
          c.step(core.now())
        }
        core.wake()
      }
      c.place = () => {
        if (Math.abs(el.getBoundingClientRect().left + scrollX - left0) > 0.5) size()
        if (core.now() - eyed > 1000) c.eye()
      }
      c.size = size
      c.go = () => {
        last = core.now()
        dirty = true
        core.wake()
      }

      /* the brush. everything in units of the shape */
      const base = () => x.setTransform(k, 0, 0, k, ox, oy)
      const stamp = (src: any, U: any, a: any, t: any, r: any, b: any) => {
        const X = Math.max(0, Math.floor(ox + a * k)),
          Y = Math.max(0, Math.floor(oy + t * k)),
          W = Math.min(cv.width, Math.ceil(ox + r * k)) - X,
          H = Math.min(cv.height, Math.ceil(oy + b * k)) - Y
        if (W < 1 || H < 1) return
        const g = PHASE * k
        U.px = [W, H]
        U.o = [g, g]
        U.at = [X - ox + g, Y - oy + g]
        U.cell = c.cell
        U.dpr = k
        const j: any =
            ready && ready.length && ready[0].src === src && ready[0].W === W && ready[0].H === H
              ? ready.shift()
              : null,
          s: any = j ? shelf : core.stamp(src, U)
        blind = !s
        if (!s) return
        log.push({ src, U, W, H })
        x.save()
        x.setTransform(1, 0, 0, 1, 0, 0)
        x.drawImage(s, j ? j.x : 0, j ? j.y : s.height - H, W, H, X, Y, W, H)
        x.restore()
      }
      // at rest only the time and the breath change. so all resting controls can say beforehand what they will draw, and it is made in one go
      c.ahead = () =>
        log.map((j: any) => ({ ...j, U: { ...j.U, b: c.b, ["T" in j.U ? "T" : "t"]: c.T % 130 } }))
      c.play = (jobs: any, on_: any) => {
        ready = on_ ? jobs.slice() : null
        shelf = on_
        keep = true
        paint(c.b)
        keep = false
        ready = shelf = null
      }
      // soft light around the body. m: the breath, 1 = breathed in. spots: [x, y, reach, strength]
      c.glow = (path: any, m: any, ...spots: any) => {
        c.lx = spots[0][0]
        /* where the light is, for the tests */ m *= 1 + 0.5 * cl(c.surge, -0.4, 1.2)
        const s: any = mix(1, 0.22, open),
          put: any = (from: any, a: any, [l, t, w, h]: any) => {
            x.save()
            x.setTransform(1, 0, 0, 1, 0, 0)
            if (wf < 0.5) x.globalCompositeOperation = "lighter"
            x.globalAlpha = a * mix(1, 0.8, wf)
            x.drawImage(from, 0, 0, w, h, l, t, w, h)
            x.restore()
          }
        if (keep && kept) return put(kept, m, kept.area)
        const lit = spots.map((p: any) => p[3] * s * (keep ? 1 : m))
        if (!lit.some((v: any) => v >= 0.01)) return
        // only as large as the light with its blur, and painted small from the start: what is blurred has no fine detail to lose. full size only for the dots
        let l = 1e6,
          t = 1e6,
          R = 0,
          B = 0
        spots.forEach(([X, Y, r]: any, i: any) => {
          if (lit[i] < 0.01) return
          r += FAR
          l = Math.min(l, ox + (X - r) * k)
          R = Math.max(R, ox + (X + r) * k)
          t = Math.min(t, oy + (Y - r) * k)
          B = Math.max(B, oy + (Y + r) * k)
        })
        l = Math.floor(cl(l, 0, cv.width))
        t = Math.floor(cl(t, 0, cv.height))
        const W = Math.ceil(cl(R, 0, cv.width)) - l,
          H = Math.ceil(cl(B, 0, cv.height)) - t
        if (W < 1 || H < 1) return
        const looks = spots.map(([X, Y, r]: any) => {
          const g = x.createRadialGradient(X, Y, 0, X, Y, r)
          g.addColorStop(0, rgb(Q.glow[0]))
          g.addColorStop(0.3, rgb(Q.glow[1]))
          g.addColorStop(1, `rgba(${Q.glow[2].map(Math.round)},0)`)
          return g
        })
        const lay = (q: any, i = 1) => {
          const z = pad_(i, W / q, H / q)
          z.setTransform(k / q, 0, 0, k / q, (ox - l) / q, (oy - t) / q)
          looks.forEach((g: any, i: any) => {
            if (lit[i] < 0.01) return
            z.globalAlpha = Math.min(1, lit[i])
            z.fillStyle = g
            z.fill(path)
          })
          z.setTransform(1, 0, 0, 1, 0, 0)
          z.globalAlpha = 1
          return z.canvas
        }
        const bx = pad_(0, W, H),
          big = (from: any, q: any, a: any) => {
            bx.globalAlpha = a
            bx.imageSmoothingQuality = q > 4 && !pad.soft ? "high" : "low"
            bx.drawImage(from, 0, 0, W / q, H / q, 0, 0, W, H)
            bx.globalAlpha = 1
          },
          soft = (i: any, q: any, ...rs: any) => {
            const from: any = lay(q, i),
              z = pad_(i + 1, W / q, H / q)
            for (const [r, a] of rs) {
              z.globalAlpha = a
              z.filter = `blur(${(r * k) / q}px)`
              z.drawImage(
                from,
                0,
                0,
                Math.ceil(W / q),
                Math.ceil(H / q),
                0,
                0,
                Math.ceil(W / q),
                Math.ceil(H / q),
              )
            }
            z.filter = "none"
            z.globalAlpha = 1
            return z.canvas
          }
        if (core.weak() && pad_(0, 1, 1) && pad.soft && !keep && c.moving) {
          const q = 4 * Math.max(1, k),
            from: any = soft(1, q, [9, 1], [16, 0.75], [3, 0.75])
          x.save()
          x.setTransform(1, 0, 0, 1, 0, 0)
          if (wf < 0.5) x.globalCompositeOperation = "lighter"
          x.globalAlpha = 0.55 * mix(1, 0.8, wf)
          x.imageSmoothingQuality = "low"
          x.drawImage(from, 0, 0, W / q, H / q, l, t, W, H)
          x.restore()
          return
        } // a weak machine leaves the fine dots of the glow out while it moves
        if (pad.soft) {
          const q = 4 * Math.max(1, k)
          big(soft(1, q, [9, 1], [16, 0.75]), q, 1)
        } else
          for (const [r, a] of [
            [9, 1],
            [16, 0.75],
          ]) {
            const q = Math.max(1, r * k * 2)
            big(lay(q), q, a)
          } // small and big again = soft, for browsers without a blur
        bx.globalCompositeOperation = "destination-in"
        bx.setTransform(1, 0, 0, 1, -l, -t)
        bx.fillStyle = bx.createPattern(tile(Math.max(4, Math.round(4.4 * d))), "repeat")
        bx.fillRect(l, t, W, H)
        bx.setTransform(1, 0, 0, 1, 0, 0)
        bx.globalCompositeOperation = "source-over"
        {
          const q = pad.soft ? Math.max(1, k * 1.1) : Math.max(1, 5 * k)
          big(pad.soft ? soft(3, q, [2.5, 1]) : lay(q), q, 0.75)
        }
        if (keep) {
          kept = document.createElement("canvas")
          kept.width = W
          kept.height = H
          kept.area = [l, t, W, H]
          core.flat2d(kept).drawImage(bx.canvas, 0, 0, W, H, 0, 0, W, H)
          put(kept, m, kept.area)
        } else put(bx.canvas, 1, [l, t, W, H])
      }
      c.leave = (s: any) => {
        const a = (s.k ?? 1) * open
        if (a < 0.01) return
        const H = c.H,
          W = c.W,
          q = new Path2D()
        q.addPath(s.clip || s.p)
        if (s.way && !s.clip) {
          if (s.way < 0) q.rect(s.l + 0.6 - PHASE, -PHASE, PHASE, H + 2 * PHASE)
          else q.rect(s.l - 0.6 + PHASE, -PHASE, -PHASE, H + 2 * PHASE)
        } else if (!s.clip) q.rect(-PHASE, H - 2, W + 2 * PHASE, PHASE + 2)
        const U: any = {
          way: s.way || 0,
          b: c.b,
          k: cl(a),
          sw: cl(flow.v) * 0.8,
          T: c.T % 130,
          g: [s.l, s.r, s.top || 0, s.bot ?? H],
          n: [s.lean || 0, s.reach, s.soft ?? 2, s.in_ ?? 14],
          h: [c.hx, c.hr, c.hk, c.surge],
          hot: (s.hot || Q.hot).map((v: any) => v / 255),
          far: (s.far || Q.far).map((v: any) => v / 255),
        }
        x.save()
        x.clip(q)
        if (s.way)
          stamp(
            SPILL,
            U,
            s.way < 0 ? s.l - 60 : s.l - 32,
            -UP,
            s.way < 0 ? s.l + 32 : s.l + 60,
            H + DOWN,
          )
        else
          stamp(
            SPILL,
            U,
            s.l - (s.lean || 0) - (s.soft ?? 2) * 3 - 40,
            (s.bot ?? H) * 0.6,
            s.r + 60,
            H + DOWN,
          )
        x.restore()
      }
      // the fine line of light on the closed side, like on the button
      c.lip = (p: any, a: any, t: any, r: any, b: any, s = 1) => {
        s *= open * (1 - wf) * (1 - Q.rim) * 0.85
        if (s < 0.01) return
        const g = x.createLinearGradient(a, t, r, b),
          l = Q.lip.map(Math.round)
        g.addColorStop(0, `rgba(${l},1)`)
        g.addColorStop(1, `rgba(${l},0)`)
        x.save()
        x.clip(p)
        x.globalAlpha = s
        x.strokeStyle = g
        x.lineWidth = 2.6
        x.stroke(p)
        x.restore()
      }
      c.fill = (p: any, style: any, inside: any, edge: any, s = Q.rim) => {
        x.fillStyle = style
        x.fill(p)
        const z = inside && (inside.k ?? 1)
        if (z >= 0.01 && flow.v + tide.v >= 0.01 && !(c.moving && core.soft())) {
          x.save()
          x.clip(p)
          stamp(
            PLAY,
            {
              S: [c.W, c.H],
              t: c.T % 130,
              b: c.b,
              z: [inside.l, inside.r, inside.thinL ?? -99, inside.thinR ?? 9999],
              q: inside.quiet || [-999, 0, 1, 1],
              m: [cl(flow.v), cl(tide.v), z],
              h: [c.hx, c.hy, c.hr, c.hk],
              c1: Q.dot.map((v: any) => v / 255),
              c2: Q.peak.map((v: any) => v / 255),
            },
            inside.l - 31,
            -14,
            inside.r + 31,
            c.H,
          )
          x.restore()
        }
        if (edge && s > 0.01) {
          x.save()
          x.clip(p)
          x.globalAlpha = s
          x.strokeStyle = edge
          x.lineWidth = 2.4
          x.stroke(p)
          x.restore()
        }
        x.save()
        x.clip(p)
        x.setTransform(1, 0, 0, 1, 0, 0)
        x.fillStyle = x.createPattern(GRAIN(), "repeat")
        x.fillRect(0, 0, cv.width, cv.height)
        x.restore()
      }
      // the light that runs along a line, away from the finger
      c.comet = (X: any, Y: any, s = 1, tall = 0.3) => {
        const k = Math.min(0.8, c.hk * s * 0.75) * (1 + 0.15 * wf)
        if (k < 0.012) return
        x.save()
        x.translate(X, Y)
        x.scale(2.6, tall)
        const g = x.createRadialGradient(0, 0, 0, 0, 0, 22),
          A = wf > 0.5 ? Q.edge : Q.glow[0],
          B = wf > 0.5 ? Q.body : Q.glow[1]
        for (const [t, a, v] of [
          [0, 0.95, A],
          [0.25, 0.5, B],
          [0.6, 0.13, B],
          [1, 0, B],
        ])
          g.addColorStop(t, `rgba(${v.map(Math.round)},${a * k})`)
        x.fillStyle = g
        x.fillRect(-22, -22, 44, 44)
        const h = x.createLinearGradient(-20, 0, 20, 0),
          v = (wf > 0.5 ? Q.hot : mx(Q.hot, WHITE, 0.6)).map(Math.round)
        for (const [t, a] of [
          [0, 0],
          [0.5, 1],
          [1, 0],
        ])
          h.addColorStop(t, `rgba(${v},${a * Math.min(1, k * 1.4)})`)
        x.fillStyle = h
        x.fillRect(-20, -0.8 / tall, 40, 1.6 / tall)
        x.restore()
      }
      // how far something at X is lifted while the wave runs under it
      c.ride = (X: any, high = 4, slow = 1) =>
        c.hk < 0.02
          ? 0
          : -high *
            Math.min(1, c.hk * 1.3) *
            Math.exp(-(((Math.abs(X - c.hx) - c.hr * slow) / 34) ** 2))
      c.run = (a: any, b: any, stops: any) => {
        const g = x.createLinearGradient(a, 0, b, 0)
        for (const [X, v] of stops) g.addColorStop(cl((X - a) / (b - a)), v)
        return g
      }
      c.text = (s: any, X: any, Y: any, v: any) => {
        x.font = c.font
        x.textAlign = "center"
        x.textBaseline = "middle"
        x.fillStyle = v
        if (!c.flip) return x.fillText(s, X, Y + 0.5)
        x.save()
        x.translate(X, 0)
        x.scale(-1, 1)
        x.fillText(s, 0, Y + 0.5)
        x.restore()
      }
      c.wide = (s: any) => {
        x0.font = c.font
        return x0.measureText(s).width
      }
      c.line = (p: any, X: any, Y: any, s: any, v: any, wide: any) => {
        x.save()
        x.translate(c.flip ? X + wide : X, Y)
        x.scale(c.flip ? -s : s, s)
        x.strokeStyle = v
        x.lineWidth = 1.65 / s
        x.lineCap = x.lineJoin = "round"
        x.stroke(p)
        x.restore()
      }
      c.on = (p: any, f: any) => {
        x.save()
        x.clip(p)
        f(x)
        x.restore()
      }
      c.outside = (p: any, f: any) => {
        const q = new Path2D()
        q.rect(-PHASE, -PHASE, c.W + 2 * PHASE, c.H + 2 * PHASE)
        q.addPath(p)
        x.save()
        x.clip(q, "evenodd")
        f(x)
        x.restore()
      }
      // the body in the chosen color, fading into the thin lines on both sides
      c.ribbon = (l: any, r: any, fall = 90, A = Q.body, B = Q.mid) => {
        if (keep && ribbon) return ribbon
        const s: any = [],
          m = (l + r) / 2,
          z = (r - l) * 0.8 + 1
        const N = c.hk > 0.01 ? 160 : 60,
          hot = mx(Q.hot, Q.edge, Q.rim)
        for (let i = 0; i <= N; i++) {
          const X = (c.W * i) / N,
            e = Math.max(l - X, X - r, 0),
            a = Math.exp(-((e / fall) ** 2)),
            q = Math.exp(-(((X - m) / z) ** 2)),
            v = mx(G.line, mx(A, B, q), a)
          s.push([
            X,
            c.hk > 0.01
              ? rgb(
                  v,
                  hot,
                  c.hk * 1.3 * Math.exp(-(((Math.abs(X - c.hx) - c.hr) / 34) ** 2)) * (1 - 0.7 * a),
                )
              : rgb(v),
          ])
        }
        const g = c.run(0, c.W, s)
        if (keep) ribbon = g
        return g
      }
      // the fine edge follows the same fade. only made when the color needs it
      c.edge = (l: any, r: any, fall: any) => {
        if (Q.rim <= 0.01) return null
        if (keep && rims) return rims
        const was = ribbon
        ribbon = null
        const g = c.ribbon(l, r, fall, Q.edge, Q.edge)
        ribbon = was
        if (keep) rims = g
        return g
      }
      const paint = (b: any, to = x0) => {
        x = to
        log = []
        const n = to.canvas
        if (n.width !== cv.width || n.height !== cv.height) {
          n.width = cv.width
          n.height = cv.height
        }
        c.b = b
        c.calls++
        shade()
        x.setTransform(1, 0, 0, 1, 0, 0)
        x.clearRect(0, 0, n.width, n.height)
        base()
        c.live = !!draw(c)
        x = x0
      }

      c.step = (n: any) => {
        const dt = cl((n - last) / 1000, 0, 0.1)
        last = n
        if (!w) return false
        const first = dirty && !c.more
        let busy = c.more
        c.more = false
        c.dt = dt
        const quiet = c.how() === "off"
        for (const s of mine) {
          if (quiet && s.v !== s.to) {
            s.jump(s.to)
            busy = true
          }
          if (s.go(dt)) busy = true
        }
        for (const s of more.follow || []) if (s.v !== s.to || s.u) busy = true
        if (ht < LAST) {
          ht += dt
          const q = Math.min(1, ht / LAST)
          c.hr = 6 + 170 * ht + 400 * ht * ht
          c.hk = q < 1 ? hp * Math.pow(1 - q, 1.2) : 0
          busy = true
        }
        c.surge = rush.v
        if (qt < 1) {
          qt = calm || away ? 1 : Math.min(1, qt + dt / (hand ? 0.25 : qd))
          Q =
            qt === 1 ? { ...Q1 } : hand ? lerp(Q, Q1, 1 - Math.exp(-dt * 45)) : lerp(Q0, Q1, sm(qt))
          busy = true
        }
        if (gt < 1) {
          gt = calm || away ? 1 : Math.min(1, gt + dt / 0.22)
          G = gt === 1 ? G1 : { ...G1 }
          if (gt < 1) for (const i in PAGE[0]) G[i] = mx(G0[i], G1[i], gt)
          wf = mix(G0.w, G1.w, gt)
          busy = true
        }
        away = false
        const to = o.open === false ? 0 : 1
        if (open !== to) {
          open += (to - open) * (1 - Math.exp(-dt * (to ? 9 : 22)))
          if (calm || Math.abs(to - open) < 0.004) open = to
          busy = true
        }
        const plays = flow.v + tide.v > 0.01 && !blind,
          off = c.how() === "off",
          breath = off ? 0.6 : L.breath(n / 1000)
        if (!off && !core.tired) c.T += dt * c.v * (c.how() === "bold" ? 1.35 : 1)
        const weak = core.weak()
        const small = weak && busy
        if (small !== low && (low || !first) && geo.d > 1) {
          low = small
          grid()
          dirty = true
        }
        c.moving = busy
        if (busy || dirty) {
          rouse()
          kept = ribbon = rims = null
          keep = false
          dirty = false
          paint(breath)
          return true
        }
        if (off || !c.live || (plays && !weak && (nap || core.tired))) {
          rouse()
          return false
        }
        if (!plays || weak) {
          if (!c.still) {
            rouse()
            paint(1, ux)
            paint(0)
            core.rest(c, 1)
          }
          return false
        }
        if (!drift.has(c)) {
          rouse()
          drift.add(c)
          beat()
        }
        if (n - drawn < 40) return false
        drawn = n
        if (line_) {
          c.b = breath
          line_.push(c)
          return false
        }
        keep = true
        paint(breath)
        keep = false
        return false
      }

      const see = new IntersectionObserver(
          (e) => {
            c.seen = e[e.length - 1].isIntersecting
            if (c.seen) c.go()
            else {
              rouse()
              kept = ribbon = rims = null
            }
          },
          { rootMargin: "96px" },
        ),
        ro = new ResizeObserver(size),
        fonts = () => {
          was = ""
          size()
        }
      see.observe(cv)
      ro.observe(el)
      if (el.parentElement) ro.observe(el.parentElement)
      addEventListener("resize", size)
      if (document.fonts) document.fonts.addEventListener("loadingdone", fonts)
      c.set = (v: any) => {
        Object.assign(o, v)
        if (v.color !== undefined && v.color !== pick) {
          recolor(v.color, v.time)
          if (c.seen === false)
            away = true /* nobody is looking: it has the new color already when it comes into view */
        }
        if (v.fill) {
          flow.to = v.fill === "flow" ? 1 : 0
          tide.to = v.fill === "tide" ? 1 : 0
        }
        if ("dot" in v) {
          was = ""
          size()
        }
        c.go()
      }
      c.off = [
        () => {
          core.all.delete(c)
          see.disconnect()
          ro.disconnect()
          removeEventListener("resize", size)
          if (document.fonts) document.fonts.removeEventListener("loadingdone", fonts)
          rouse()
          two.gone()
          el.classList.remove("light", "light-wave")
        },
      ]
      c.destroy = () => {
        c.off.forEach((f: any) => f())
        c.off = []
      }
      core.all.add(c)
      core.watch(el)
      core.warm([SPILL], [PLAY])
      /* prepared while the page rests: the first tabs further down a page cost 167 ms in Firefox */ c.start =
        () => {
          size()
          return c
        }
      return c
    }
    const plain = (o: any) => Object.assign({ color: "ice", fill: "flow", open: true }, o),
      press = (off: any, n: any, P: any, go: any, wake: any) => {
        let finger = false
        on(off, n, "pointerdown", (e: any) => {
          if (e.button) return
          P.to = 1
          finger = e.pointerType === "touch"
          if (finger) wake()
          else go(e)
        })
        on(off, n, "click", (e: any) => {
          if (!e.detail || finger) go(e, true)
          finger = false
        })
        for (const t of ["pointerup", "pointerleave", "pointercancel"])
          on(off, n, t, () => {
            P.to = 0
            wake()
          })
      }
    // did somebody come here with the keyboard? a window that closes gives the focus back too, that alone lights nothing
    let keys = true
    document.addEventListener(
      "keydown",
      (e) => {
        if (/^(Tab|Arrow|Home|End|Enter| )/.test(e.key)) keys = true
      },
      true,
    )
    document.addEventListener(
      "pointerdown",
      () => {
        keys = false
      },
      true,
    )
    const seen_ = (b: any) => keys && b.matches(":focus-visible"),
      STAY = 900 // how long a clicked button keeps the light
    // only a click moves the light, and it stays where you clicked. the mouse alone never moves it: a light that ran back when the mouse left looked like a second click
    // a button whose window or menu is still open keeps the light until that closes: the light says where you are
    const opened = (b: any) => b.getAttribute("aria-expanded") === "true"
    const key = (e: any, map: any) => map[e.key],
      rtl = (el: any) => getComputedStyle(el).direction === "rtl"

    /* ---------- tabs and actions: one line that rises under one of the words ---------- */
    // a word, or a line icon (any svg made of lines) and a word. drawn, so both change color exactly at the edge of the wave
    const outline = (g: any) => {
      const p = new Path2D()
      for (const n of g.querySelectorAll("path,circle,ellipse,rect,line,polyline,polygon")) {
        const v = (k: any, d = 0) => parseFloat(n.getAttribute(k) ?? d) || 0,
          t = n.tagName,
          q = new Path2D(t === "path" ? n.getAttribute("d") || "" : "")
        if (t === "circle" || t === "ellipse")
          q.ellipse(
            v("cx"),
            v("cy"),
            t === "circle" ? v("r") : v("rx"),
            t === "circle" ? v("r") : v("ry"),
            0,
            0,
            2 * PI,
          )
        else if (t === "rect") {
          const r = Math.max(v("rx"), v("ry"))
          if (q.roundRect) q.roundRect(v("x"), v("y"), v("width"), v("height"), r)
          else q.rect(v("x"), v("y"), v("width"), v("height"))
        } else if (t === "line") {
          q.moveTo(v("x1"), v("y1"))
          q.lineTo(v("x2"), v("y2"))
        } else if (t !== "path") {
          const a = (n.getAttribute("points") || "")
            .trim()
            .split(/[\s,]+/)
            .map(Number)
          for (let i = 0; i + 1 < a.length; i += 2) q.lineTo(a[i], a[i + 1])
          if (t === "polygon") q.closePath()
        }
        p.addPath(q)
      }
      return p
    }
    const label = (b: any) => {
      const g = b.querySelector("svg"),
        art = g && outline(g),
        I = 22,
        box = (g && g.viewBox.baseVal.width) || 24,
        text = () => b.textContent.trim(),
        wide = (c: any) => {
          const t = text()
          return (t ? c.wide(t) : 0) + (art ? I + (t ? 8 : 0) : 0)
        }
      return {
        wide,
        draw(c: any, X: any, Y: any, v: any) {
          const t = text(),
            w = wide(c)
          if (art) c.line(art, X - w / 2, Y - I / 2, I / box, v, I)
          if (t) c.text(t, art ? X + (I + 8) / 2 : X, Y, v)
        },
      }
    }
    /* ---------- sheet: the top edge of a panel is the wave of its tabs ---------- */
    // left of the lit tab the edge runs low, right of it high. the panel itself is drawn under that line, so the tab is a piece of the panel. the light falls into what it opened
    const sheetTop = (c: any, a: any, s: any, C: any) => {
      const { W, H } = c,
        p = new Path2D(),
        av = Math.max(0, a),
        rl = Math.max(0.01, Math.min(c.corner ?? C, av * 0.45))
      p.moveTo(0, H + 70)
      if (a <= 2) p.arcTo(0, 0, C, 0, C)
      else {
        p.arcTo(0, H, rl + 0.01, H, rl)
        p.arcTo(a, H, a + s, 0, Math.min(34, av * 0.55))
        p.arcTo(a + s, 0, W, 0, 3)
      }
      const Cr = c.flat ? 0.01 : C
      p.arcTo(W, 0, W, C, Cr)
      p.lineTo(W, H + 70)
      p.closePath()
      return p
    }
    const sheetSides = (c: any, a: any, z: any, s: any, C: any, x: any, body: any) => {
      const { W, H, G } = c,
        line = (X: any, y0: any, y1: any, col: any, k: any, C: any) => {
          const g = x.createLinearGradient(0, y0, 0, y1),
            q = new Path2D(),
            j = X < 9 ? C : W - C,
            v = col.map(Math.round)
          g.addColorStop(0, `rgba(${v},${k})`)
          g.addColorStop(1, `rgba(${v},0)`)
          q.moveTo(j, y0 + 0.6)
          q.arcTo(X, y0 + 0.6, X, y1, C - 0.6)
          q.lineTo(X, y1)
          x.strokeStyle = g
          x.lineWidth = 1.2
          x.stroke(q)
        }
      const l = a <= 2 ? 1 : 0,
        r = z + s >= W - 4 ? 1 : 0
      const rl = l ? C : Math.max(0.7, Math.min(C, a * 0.45))
      if (l || !(c.corner < 12))
        line(0.6, l ? 0 : H, H + 60, l ? body : G.line, l ? 0.9 : Math.min(1, a / 60), rl)
      if (!c.flat) line(W - 0.6, 0, H + 60, r ? body : G.line, r ? 0.9 : 1, C)
    }
    // act = these are actions, not a choice: it rests in silver on the first one, flows to the one you point at in the color, and goes home again
    const HINT = 0.07 // how much of the movement a hover may show. a click shows all of it
    const tabs = (el: any, opt: any) => strip(el, opt, false),
      actions = (el: any, opt: any) => strip(el, opt, true)
    const strip: any = (el: any, opt: any, act: any) => {
      const o: any = plain(opt),
        off: any = [],
        all = [...el.children],
        says = all.map(label),
        still = o.rest || "silver"
      let pick = o.color
      if (act) o.color = still
      const radio = el.getAttribute("role") === "radiogroup",
        state = radio ? "aria-checked" : "aria-selected",
        panel = (b: any) => document.getElementById(b.getAttribute("aria-controls")),
        A = spring(0, 260, 0.94, 0.02),
        B = spring(0, 260, 0.94, 0.02),
        P = spring(0, 420, 0.9),
        V = spring(0, 420, 1)
      let hov = -1
      const at = (e: any, i: any) => {
        const s: any = c.spot(e),
          r = cells[i]
        c.hit(...(s || (r ? [(r[0] + r[1]) / 2, 22] : [0, 22])), 1)
      }
      if (act) el.setAttribute("role", "group")
      else if (!radio) el.setAttribute("role", "tablist")
      let put: any = -1
      const home = () =>
          put >= 0 && !off_(all[put])
            ? put
            : Math.max(
                0,
                all.findIndex((b) => !b.disabled),
              ),
        off_ = (b: any) => b.disabled || b.getAttribute("aria-disabled") === "true"
      let now: any = act
          ? home()
          : (o.active ??
            Math.max(
              0,
              all.findIndex((b) => b.getAttribute(state) === "true"),
            )),
        cells: any = [],
        half: any = 0
      const aim: any = (jump: any) => {
        const r = cells[now]
        if (!r) return
        const m = (r[0] + r[1]) / 2,
          t = says[now].wide(c) / 2,
          a = o.sheet && !now ? -34 : Math.max(5, Math.min(r[0] + 7, m - t - 17)),
          b =
            o.sheet && now === all.length - 1 && r[1] > c.W - 30
              ? c.W + 20
              : Math.max(r[1] - 23, m + t),
          right = a >= A.to
        A.s = right ? 170 : 360
        B.s = right ? 360 : 170
        if (jump) {
          A.jump(a)
          B.jump(b)
          half = 0
        } else {
          A.to = a
          B.to = b
        }
      }
      const mark = () =>
          all.forEach((b, j) => {
            b.setAttribute(state, j === now)
            b.tabIndex = j === now ? 0 : -1
            const p = radio ? null : panel(b)
            if (p) p.hidden = j !== now
          }),
        go: any = (i: any, tell: any) => {
          if (i === now || !all[i] || off_(all[i])) return
          now = i
          mark()
          aim()
          if (tell && c.hk < 0.2 && cells[i]) c.hit((cells[i][0] + cells[i][1]) / 2, 22, 0.7)
          else c.go()
          if (tell && o.onChange) o.onChange(i)
        }
      const c: any = piece(
        el,
        o,
        44,
        [A, B, P, V],
        (c: any) => {
          const { W, H, Q, G, b } = c,
            s: any = 16,
            a = A.v - Math.max(0, c.surge) * 5,
            z = Math.max(B.v, A.v + 34) + Math.max(0, c.surge) * 5,
            e = P.v,
            p = wave(W, a, z, H, s, 34),
            names = (v: any) =>
              all.forEach((t, i) => {
                const r = cells[i]
                const m = (r[0] + r[1]) / 2
                says[i].draw(
                  c,
                  m,
                  H / 2 + (i === now ? 0 : c.ride(m, 3)),
                  off_(t)
                    ? rgb(G.soft, G.page, 0.5)
                    : i === hov && v
                      ? rgb(G.soft, G.word, V.v)
                      : v || rgb(G.soft),
                )
              }),
            to = says[now].wide(c) / 2 + 7,
            R = Math.min(34, a * 1.3)
          half += (to - half) * (half && !calm ? 1 - Math.exp(-c.dt * 14) : 1)
          if (Math.abs(to - half) > 0.1) c.more = true
          else half = to
          c.v = 0.2 + Math.min(0.9, Math.abs(A.u + B.u) / 900)
          if (o.sheet) {
            c.flat = !!o.flat
            const S = sheetTop(c, a, s, 24),
              left = a <= 2 ? -12 : a - 0.2 * R,
              bay = a <= 2 ? 3 : 1 + 0.55 * R
            c.on(S, (x: any) => {
              x.fillStyle = o.sheet[G.w > 0.5 ? 1 : 0]
              x.fill(S)
              c.glow(
                p,
                (mix(0.72, 1, b) + e * 0.25) * 0.8,
                [z + s + 4, 2, 58, 1],
                [Math.max(a, 30), H - 2, 80, 1],
              )
              c.fill(
                p,
                c.ribbon(a + 8, z + 8),
                {
                  l: a - 6,
                  r: z + s + 4,
                  thinL: a - 8,
                  thinR: z + s + 8,
                  quiet: [(cells[now][0] + cells[now][1]) / 2, H / 2, half, 14],
                },
                c.edge(a + 8, z + 8, 90),
              )
              c.lip(p, 0, 0, 0, H * 0.8)
              const F = new Path2D()
              F.rect(-PHASE, H - 2, W + 2 * PHASE, PHASE)
              c.leave({ p, clip: p, l: left, r: z, lean: s, soft: bay, reach: 0.5 })
              c.on(F, () => c.leave({ p, clip: F, l: left, r: z, lean: s, soft: bay, reach: 0.5 }))
            })
            c.outside(new Path2D(), (x: any) => sheetSides(c, a, z, s, 24, x, Q.body))
            c.outside(p, () => {
              const r = c.hr
              if (c.hx - r < a) c.comet(c.hx - r, H - 1)
              if (c.hx + r > z + s) c.comet(c.hx + r, 1)
              names(rgb(G.soft))
            })
            c.on(p, () =>
              says.forEach((t, i) => {
                const r = cells[i]
                t.draw(
                  c,
                  (r[0] + r[1]) / 2,
                  H / 2,
                  off_(all[i]) ? rgb(G.soft, G.page, 0.5) : rgb(Q.ink),
                )
              }),
            )
            return true
          }
          c.glow(
            p,
            mix(0.72, 1, b) + e * 0.25 + (hov === now ? V.v * 0.12 : 0),
            [z + s + 4, 2, 58, 1],
            [a - 4, H - 2, 58, 1],
          )
          c.fill(
            p,
            c.ribbon(a + 8, z + 8),
            {
              l: a - 6,
              r: z + s + 4,
              thinL: a - 8,
              thinR: z + s + 8,
              quiet: [(a + z + s) / 2, H / 2, half, 14],
            },
            c.edge(a + 8, z + 8, 90),
          )
          c.lip(p, 0, 0, 0, H * 0.8)
          c.leave({ p, l: a - 0.2 * R, r: z, lean: s, soft: 1 + 0.55 * R, reach: 0.36 })
          c.outside(p, () => {
            const r = c.hr
            if (c.hx - r < a) c.comet(c.hx - r, H - 1)
            if (c.hx + r > z + s) c.comet(c.hx + r, 1)
            names(rgb(G.soft))
          })
          c.on(p, () =>
            says.forEach((t, i) => {
              const r = cells[i]
              t.draw(
                c,
                (r[0] + r[1]) / 2,
                H / 2,
                off_(all[i]) ? rgb(G.soft, G.page, 0.5) : rgb(Q.ink),
              )
            }),
          )
          return true
        },
        {
          words: all[0],
          measure: (_: any, u: any, fresh: any) => {
            const e = el.getBoundingClientRect(),
              z = u * core.zoomed(el, e)
            const was = cells.join()
            cells = all.map((b) => c.span(b, e, z))
            if (fresh) aim(true)
            else if (was && was !== cells.join()) {
              aim()
              c.go()
            }
          },
        },
      )
      if (act) {
        let lit = false,
          held: any = 0
        const show = (i: any, on_: any) => {
            const v = on_ ? pick : still
            lit = on_
            now = i
            aim()
            if (v !== c.o.color) c.set({ color: v, time: 0.2 })
            else c.go()
          },
          back = () => {
            clearTimeout(held)
            held = 0
            const w = all.findIndex(opened),
              f = w < 0 ? all.findIndex((b) => seen_(b) && !off_(b)) : w
            show(f < 0 ? home() : f, f >= 0)
          }
        // pointing only wakes the word. the light runs to it with the click, stays a moment, then goes home to the first one
        const fire = (e: any, i: any) => {
          clearTimeout(held)
          put = i
          show(i, true)
          at(e, i)
          held = setTimeout(back, STAY)
        }
        all.forEach((b, i) => {
          if (b.tagName === "BUTTON" && !b.hasAttribute("type")) b.type = "button"
          on(off, b, "pointerenter", (e: any) => {
            if (off_(b) || e.pointerType === "touch") return
            hov = i
            V.to = 1
            c.go()
          })
          on(off, b, "pointerleave", () => {
            V.to = 0
            if (hov === i) hov = -1
            c.go()
          })
          on(off, b, "focus", () => {
            if (seen_(b)) {
              clearTimeout(held)
              held = 0
              show(i, true)
              if (cells[i]) c.hit((cells[i][0] + cells[i][1]) / 2, 22, HINT)
            }
          })
          press(
            off,
            b,
            P,
            (e: any) => {
              if (!off_(b)) fire(e, i)
            },
            () => c.go(),
          )
        })
        on(off, el, "focusout", (e: any) => {
          if (!el.contains(e.relatedTarget) && !held && lit && !opened(all[now]))
            show(home(), false)
        })
        const mo = new MutationObserver((m) => {
          const turn = m.some((x) => x.attributeName === "aria-expanded")
          if (turn && !all.some(opened)) put = -1
          /* its window closed: back to the main button */ c.size()
          if (!lit || off_(all[now]) || turn) back()
          else {
            aim()
            c.go()
          }
        })
        for (const b of all)
          mo.observe(b, {
            attributes: true,
            attributeFilter: ["disabled", "aria-expanded"],
            childList: true,
            characterData: true,
            subtree: true,
          })
        c.start()
        return {
          set({ color, ...rest }: any) {
            if (color !== undefined) pick = color
            c.set(color !== undefined && lit ? { ...rest, color } : rest)
            return this
          },
          destroy() {
            off.forEach((f: any) => f())
            mo.disconnect()
            el.removeAttribute("role")
            c.destroy()
          },
          piece: c,
        }
      }
      all.forEach((b, i) => {
        b.setAttribute("role", radio ? "radio" : "tab")
        if (b.tagName === "BUTTON") b.type = "button"
        const p = radio ? null : panel(b)
        if (p) {
          p.setAttribute("role", "tabpanel")
          if (!b.id) b.id = "light-wave-" + ++count
          p.setAttribute("aria-labelledby", b.id)
        }
        on(off, b, "pointerenter", () => {
          if (off_(b)) return
          hov = i
          V.to = 1
          c.go()
        })
        on(off, b, "pointerleave", () => {
          V.to = 0
          c.go()
        })
        on(off, b, "click", () => go(i, true))
        press(
          off,
          b,
          P,
          (e: any) => {
            if (!off_(b)) at(e, i)
          },
          () => c.go(),
        )
      })
      on(off, el, "keydown", (e: any) => {
        const n = all.length,
          way = rtl(el) ? -1 : 1,
          d = key(e, {
            ArrowRight: way,
            ArrowLeft: -way,
            ArrowDown: radio ? 1 : 0,
            ArrowUp: radio ? -1 : 0,
          })
        let j = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : d ? (now + d + n) % n : -1
        if (j < 0) return
        e.preventDefault()
        for (let i = 0; i < n && off_(all[j]); i++)
          j = (j + (d || (e.key === "End" ? -1 : 1)) + n) % n
        go(j, true)
        all[now].focus()
      })
      mark()
      c.start()
      return {
        set(v: any) {
          c.set(v)
          if ("active" in v) go(v.active)
          return this
        },
        destroy() {
          off.forEach((f: any) => f())
          c.destroy()
        },
        piece: c,
      }
    }

    /* ---------- edge: the bottom edge of a box rises and becomes its buttons ---------- */
    // one line: down the side of the box, round its corner, up over the lit button, down again and along the floor, where it dies away. the light stays inside the box
    const edge: any = (el: any, opt: any) => {
      const o: any = plain(opt),
        off: any = [],
        all = [...el.children].filter((b) => b.matches("button,a")),
        says = all.map(label),
        A = spring(0, 230, 0.95, 0.02),
        B = spring(0, 230, 0.95, 0.02),
        P = spring(0, 420, 0.9),
        F = spring(0, 300, 0.95),
        V = spring(0, 420, 1),
        LEAN = 6,
        FOOT = 18,
        TOP = 12,
        FALL = 44,
        FAR = 230
      let main = o.color,
        cells: any = [],
        put: any = -1,
        lit = false,
        held: any = 0,
        hov = -1,
        C = 24
      const off_ = (b: any) => b.disabled || b.getAttribute("aria-disabled") === "true",
        first = () => {
          const m = all.findIndex((b) => b.hasAttribute("data-main"))
          return Math.max(0, m)
        },
        lead = () => {
          const m = first()
          return off_(all[m])
            ? Math.max(
                0,
                all.findIndex((b) => !off_(b)),
              )
            : m
        },
        home = () => (put >= 0 && !off_(all[put]) ? put : lead()),
        tint = (i: any) => all[i].dataset.color || (i === first() ? main : "silver")
      const eyes: any = () => all.findIndex((b) => seen_(b) && !off_(b))
      let now: any = eyes()
      lit = now >= 0
      if (!lit) now = home()
      F.jump(lit ? 1 : 0)
      o.color = o.rest && !lit ? o.rest : tint(now)
      const aim: any = (jump: any) => {
        const r = cells[now]
        if (!r) return
        const right = r[0] >= A.to
        A.s = right ? 170 : 330
        B.s = right ? 330 : 170
        if (jump) {
          A.jump(r[0])
          B.jump(r[1])
        } else {
          A.to = r[0]
          B.to = r[1]
        }
      }
      // near a corner of the box the foot gets smaller, so corner and foot are one smooth S
      const feet = (l: any, r: any, W: any) => [
          cl((l - LEAN - C) / 0.92, 5, FOOT),
          cl((W - C - r - LEAN) / 0.92, 5, FOOT),
        ],
        rise = (p: any, l: any, r: any, y: any, [f, g]: any, t = 0) => {
          p.arcTo(l - LEAN, y, l, t, f)
          p.arcTo(l, t, r, t, TOP)
          p.arcTo(r, t, r + LEAN, y, TOP)
          p.arcTo(r + LEAN, y, r + LEAN + 60, y, g)
        },
        bump = (l: any, r: any, H: any, f: any, t = 0) => {
          const p = new Path2D()
          p.moveTo(l - LEAN - f[0] * 1.2, H)
          rise(p, l, r, H, f, t)
          p.closePath()
          return p
        }
      const c: any = piece(
        el,
        o,
        72,
        [A, B, P, F, V],
        (c: any) => {
          const { W, H, Q, G, b } = c,
            t = P.v * 3 - c.surge * 8,
            a = A.v - c.surge * 2,
            z = Math.max(B.v, A.v + 34) + c.surge * 2,
            m = (a + z) / 2,
            cy = 25,
            y = H - 0.5,
            f = feet(a, z, W),
            p = bump(a, z, H, f, t),
            room = new Path2D(),
            top = new Path2D()
          c.v = 0.2 + Math.min(0.9, Math.abs(A.u + B.u) / 900)
          room.moveTo(0, -PHASE)
          room.arcTo(0, H, C, H, C)
          room.arcTo(W, H, W, 0, C)
          room.lineTo(W, -PHASE)
          room.closePath()
          top.rect(-PHASE, -PHASE, W + 2 * PHASE, PHASE + FALL)
          const lift = t
          const names = (v: any) =>
            all.forEach((t, i) => {
              const r = cells[i]
              says[i].draw(
                c,
                (r[0] + r[1]) / 2,
                cy + (i === now ? lift : c.ride((r[0] + r[1]) / 2, 6, 0.8)),
                off_(t) ? rgb(G.soft, G.page, 0.5) : v,
              )
            })
          // the ones that wait: the box itself swells a little, no outline
          all.forEach((t, i) => {
            const r = cells[i],
              q = bump(
                r[0],
                r[1],
                H,
                feet(r[0], r[1], W),
                i === now ? 0 : c.ride((r[0] + r[1]) / 2, 6, 0.8),
              ),
              k = mix(1, 0.75, G.w) * (off_(t) ? 0.5 : 1 + (i === hov ? V.v * 0.9 : 0)),
              n = mx([255, 255, 255], [12, 14, 18], G.w).map(Math.round)
            c.on(q, (x: any) => {
              const g = x.createLinearGradient(0, 0, 0, H)
              g.addColorStop(0, `rgba(${n},${0.115 * k})`)
              g.addColorStop(0.6, `rgba(${n},${0.06 * k})`)
              g.addColorStop(1, `rgba(${n},0)`)
              x.fillStyle = g
              x.fill(q)
            })
          })
          c.on(room, () =>
            c.glow(p, (mix(0.72, 1, b) + P.v * 0.25 + (hov === now ? V.v * 0.12 : 0)) * 0.8, [
              m,
              FALL,
              70,
              1,
            ]),
          )
          c.on(top, () =>
            c.fill(
              p,
              rgb(mx(Q.body, Q.mid, 0.3)),
              {
                k: 0.6,
                l: a - 12,
                r: z + 12,
                thinL: a - 60,
                thinR: z + 60,
                quiet: [m, cy, says[now].wide(c) / 2 + 8, 14],
              },
              rgb(Q.edge),
            ),
          )
          c.leave({ p, clip: p, l: a - LEAN - 8, r: z + LEAN + 8, soft: 6, reach: 0.5, bot: FALL })
          // the line
          const hue = mx(Q.hot, Q.edge, Q.rim),
            at = (t: any) =>
              t < 0.3
                ? [mx(hue, mx(hue, Q.body, 0.5), t / 0.3), 1 - t / 6]
                : t < 0.62
                  ? [
                      mx(mx(hue, Q.body, 0.5), Q.body, (t - 0.3) / 0.32),
                      mix(0.95, 0.42, (t - 0.3) / 0.32),
                    ]
                  : [Q.body, 0.42 * cl((1 - t) / 0.38)],
            ink = ([v, k]: any, s = 1) => `rgba(${v.map(Math.round)},${k * s})`
          c.outside(new Path2D(), (x: any) => {
            const g = x.createRadialGradient(m, H * 0.6, 0, m, H * 0.6, FAR),
              q = new Path2D()
            for (let i = 0; i <= 30; i++) {
              const v = at(i / 30),
                k = c.hk * Math.exp(-((((i / 30) * FAR - c.hr * 0.8) / 26) ** 2))
              g.addColorStop(
                i / 30,
                ink(k > 0.02 ? [mx(v[0], Q.hot, k * 1.2), Math.min(1, v[1] + k)] : v),
              )
            }
            x.lineWidth = 1.5
            x.lineJoin = "round"
            q.moveTo(C, y)
            rise(q, a, z, y, f, t)
            q.lineTo(W - C, y)
            x.strokeStyle = g
            x.stroke(q)
            for (const X of C < 4 ? [] : [0.5, W - 0.5]) {
              const j = X < 9 ? C : W - C,
                v = at(cl(Math.hypot(j - m, H * 0.4) / FAR))
              if (v[1] < 0.02) continue
              const s: any = new Path2D(),
                h = x.createLinearGradient(0, H, 0, -40)
              for (const [t, k] of [
                [0, 1],
                [0.35, 0.62],
                [0.7, 0.2],
                [1, 0],
              ])
                h.addColorStop(t, ink(v, k))
              s.moveTo(X, -40)
              s.arcTo(X, y, j, y, C - 0.5)
              s.lineTo(j, y)
              x.strokeStyle = h
              x.stroke(s)
            }
          })
          c.on(room, () => {
            for (const d of [-1, 1]) {
              const X = m + d * c.hr * 0.8
              if (d < 0 ? X < a - 14 && X > 0 : X > z + 14 && X < W) c.comet(X, H - 1)
            }
          })
          // focus by keyboard: a second line around the lit one, same shape
          if (F.v > 0.01)
            c.outside(new Path2D(), (x: any) => {
              const e = 5,
                q = new Path2D(),
                s: any = LEAN * 0.85,
                g = x.createLinearGradient(0, 36, 0, 60),
                n = G.word.map(Math.round),
                k = cl(F.v)
              g.addColorStop(0, `rgba(${n},${k})`)
              g.addColorStop(1, `rgba(${n},0)`)
              q.moveTo(a - e - s, 60)
              q.arcTo(a - e, -e, z + e, -e, TOP + e)
              q.arcTo(z + e, -e, z + e + s, 60, TOP + e)
              q.lineTo(z + e + s, 60)
              x.strokeStyle = g
              x.lineWidth = 1.5
              x.stroke(q)
            })
          c.lip(p, 0, 0, 0, FALL * 0.8)
          c.outside(p, () => names(rgb(G.word)))
          c.on(p, () => names(rgb(Q.ink)))
          return true
        },
        {
          down: 0,
          words: all[0],
          measure: (_: any, u: any, fresh: any) => {
            const e = el.getBoundingClientRect(),
              z = u * core.zoomed(el, e)
            C =
              Math.min(
                32,
                parseFloat(getComputedStyle(el.parentElement || el).borderBottomLeftRadius) || 1,
              ) / u
            const was = cells.join()
            cells = all.map((b) => c.span(b, e, z))
            if (fresh) aim(true)
            else if (was && was !== cells.join()) {
              aim()
              c.go()
            }
          },
        },
      )
      const show = (i: any, on_: any) => {
          lit = on_
          now = i
          aim()
          el.toggleAttribute("data-away", i !== lead())
          const v = o.rest && !lit ? o.rest : tint(i)
          if (v !== c.o.color) c.set({ color: v, time: 0.24 })
          else c.go()
        },
        back = () => {
          clearTimeout(held)
          held = 0
          const w = all.findIndex(opened),
            f = w < 0 ? eyes() : w
          F.to = w < 0 && f >= 0 ? 1 : 0
          show(f < 0 ? home() : f, f >= 0)
        }
      // the same as a row of buttons: pointing lifts the waiting one a little, the edge itself moves with the click
      const fire = (e: any, i: any) => {
        const r = cells[i]
        clearTimeout(held)
        put = i
        F.to = 0
        show(i, true)
        c.hit(...(c.spot(e) || (r ? [(r[0] + r[1]) / 2, 25] : [0, 25])), 1)
        held = setTimeout(back, STAY)
      }
      el.setAttribute("role", el.getAttribute("role") || "group")
      all.forEach((b, i) => {
        if (b.tagName === "BUTTON" && !b.hasAttribute("type")) b.type = "button"
        on(off, b, "pointerenter", (e: any) => {
          if (off_(b) || e.pointerType === "touch") return
          hov = i
          V.to = 1
          c.go()
        })
        on(off, b, "pointerleave", () => {
          V.to = 0
          if (hov === i) hov = -1
          c.go()
        })
        on(off, b, "focus", () => {
          if (seen_(b)) {
            clearTimeout(held)
            held = 0
            F.to = 1
            show(i, true)
            if (cells[i]) c.hit((cells[i][0] + cells[i][1]) / 2, 25, HINT)
          }
        })
        press(
          off,
          b,
          P,
          (e: any) => {
            if (!off_(b)) fire(e, i)
          },
          () => c.go(),
        )
      })
      on(off, el, "focusout", (e: any) => {
        if (el.contains(e.relatedTarget)) return
        F.to = 0
        if (!held && lit && !opened(all[now])) show(home(), false)
        else c.go()
      })
      const mo = new MutationObserver((m) => {
        const turn = m.some((x) => x.attributeName === "aria-expanded")
        if (turn && !all.some(opened)) put = -1
        /* its window closed: back to the main button */ c.size()
        if (!lit || off_(all[now]) || turn) back()
        else {
          aim()
          c.go()
        }
      })
      for (const b of all)
        mo.observe(b, {
          attributes: true,
          attributeFilter: ["disabled", "aria-disabled", "data-color", "aria-expanded"],
          childList: true,
          characterData: true,
          subtree: true,
        })
      c.start()
      return {
        set({ color, ...rest }: any) {
          if (color !== undefined) main = color
          c.set({ ...rest, color: o.rest && !lit ? o.rest : tint(now) })
          return this
        },
        sync() {
          c.seen = true
          c.size()
          c.go()
          c.step(core.now())
        },
        destroy() {
          off.forEach((f: any) => f())
          mo.disconnect()
          c.destroy()
        },
        piece: c,
      }
    }

    /* ---------- arrow: a flat line that rises into a head when you point at it ---------- */
    const arrow: any = (el: any, opt: any) => {
      const o: any = plain(opt),
        off: any = [],
        d = o.back ? -1 : 1,
        O = spring(o.on ? 1 : 0, 300, 0.8),
        K = spring(0, 620, 0.5, 0.02)
      let over = false,
        foc = false,
        held: any = 0
      const show = () => {
        O.to = el.disabled ? 0 : foc || held || o.on ? 1 : over ? 0.3 : 0
        c.go()
      }
      const c: any = piece(el, o, 48, [O, K], (c: any) => {
        const { W, Q, G, b } = c,
          x0: any = d > 0 ? 3 : W - 3,
          x1 = d > 0 ? W - (W > 60 ? 8 : 5) : W > 60 ? 8 : 5,
          e = O.v,
          k = K.v + e * 4 * d,
          h = mix(11, 12.5, e),
          t = mix(0.9, 1.2, e),
          p = swept(x0 + k * 0.15, x1 + k, 24, h, d, t),
          dim = el.disabled ? 0.6 : 0,
          B = mx(mx(G.rest, G.page, dim), Q.body, e),
          E = mx(mx(mx(G.rest, G.high, 0.4), G.page, dim), Q.mid, e),
          X = x1 + k - h * 2.05 * d
        c.v = 0.5
        c.glow(p, mix(0.8, 1.05, b) / 1.05, [x1 + k - 6 * d, 24, mix(20, 40, e), cl(e) * 1.05])
        c.fill(
          p,
          c.run(
            Math.min(x0, x1),
            Math.max(x0, x1),
            d > 0
              ? [
                  [x0, rgb(G.line, B, mix(0.35, 0.8, e))],
                  [x1 - 24, rgb(B, E, e)],
                  [x1, rgb(E)],
                ]
              : [
                  [x1, rgb(E)],
                  [x1 + 24, rgb(B, E, e)],
                  [x0, rgb(G.line, B, mix(0.35, 0.8, e))],
                ],
          ),
          {
            l: Math.min(x0, x1),
            r: Math.max(x0, x1) + 6,
            thinL: d > 0 ? x1 - 26 : -99,
            thinR: d > 0 ? 999 : x1 + 26,
            k: cl(e) * 0.9,
          },
          rgb(Q.edge),
          Q.rim * cl(e),
        )
        c.leave({
          p,
          way: -2 * d,
          l: X,
          r: X,
          top: 24 - h,
          bot: 24 + h,
          lean: t,
          reach: 0.3,
          in_: 9,
          k: cl(e),
        })
        return e > 0.01
      })
      on(off, el, "pointerenter", (e: any) => {
        over = e.pointerType !== "touch"
        show()
      })
      for (const t of ["pointerleave", "pointercancel"])
        on(off, el, t, () => {
          over = false
          show()
        })
      on(off, el, "focus", () => {
        foc = seen_(el)
        show()
      })
      on(off, el, "blur", () => {
        foc = false
        show()
      })
      on(off, el, "click", () => {
        if (c.how() !== "off") K.u += 90 * d
        clearTimeout(held)
        held = setTimeout(() => {
          held = 0
          show()
        }, 420)
        show()
        c.hit(c.W / 2, 24, 0.8)
      })
      const mo = new MutationObserver(show)
      mo.observe(el, { attributes: true, attributeFilter: ["disabled"] })
      c.start()
      return {
        set(v: any) {
          c.set(v)
          show()
          return this
        },
        destroy() {
          off.forEach((f: any) => f())
          mo.disconnect()
          c.destroy()
        },
        piece: c,
      }
    }

    /* ---------- back and next: one wave that stands under the one you want ---------- */
    const pair: any = (el: any, opt: any) => {
      const o: any = plain(opt),
        off: any = [],
        [ba, nx] = el.children,
        home = () =>
          put >= 0 && ![ba, nx][put].disabled ? put : nx.disabled && !ba.disabled ? 0 : 1
      let put: any = -1
      const O = spring(home(), 250, 0.86),
        P = spring(0, 500, 0.8),
        V = spring(0, 420, 1),
        to = (v: any) => {
          O.to = v
          c.go()
        }
      let hov = -1,
        held: any = 0
      const c: any = piece(
        el,
        o,
        44,
        [O, P, V],
        (c: any) => {
          const { W, H, Q, G, b } = c,
            e = P.v,
            s: any = 16,
            one = ba.textContent.trim(),
            two = nx.textContent.trim(),
            B = Math.max(132, Math.max(c.wide(one), c.wide(two)) + 84),
            rim = Math.max(8, Math.min(42, (W - B - s) / 3)),
            a = mix(rim, W - rim - B - s, O.v),
            z = a + B,
            p = wave(W, a, z, H, s, 34),
            half: any = Math.max(27, Math.max(c.wide(one), c.wide(two)) / 2 + 9),
            n = (v: any, up = false) => {
              const ink = (b: any, i: any) =>
                b.disabled
                  ? rgb(G.soft, G.page, 0.5)
                  : up && i === hov
                    ? rgb(G.soft, G.word, V.v)
                    : v
              c.text(one, rim + (B + s) / 2, H / 2, ink(ba, 0))
              c.text(two, W - rim - (B + s) / 2, H / 2, ink(nx, 1))
            }
          c.v = 0.2 + Math.min(0.9, Math.abs(O.u) * 0.25)
          c.glow(p, mix(0.72, 1, b) + e * 0.3, [z + s + 4, 2, 60, 1], [a - 4, H - 2, 60, 1])
          c.fill(
            p,
            c.ribbon(a + 8, z + 8, 110),
            {
              l: a - 6,
              r: z + s + 4,
              thinL: a - 8,
              thinR: z + s + 8,
              quiet: [(a + z + s) / 2, H / 2, half, 14],
            },
            c.edge(a + 8, z + 8, 110),
          )
          c.lip(p, 0, 0, 0, H * 0.8)
          c.leave({ p, l: a - 0.2 * 34, r: z, lean: s, soft: 1 + 0.55 * 34, reach: 0.36 })
          c.outside(p, () => n(rgb(G.soft), true))
          c.on(p, () => n(rgb(Q.ink)))
          return true
        },
        { words: ba },
      )
      const back = () => {
        const w = [ba, nx].findIndex(opened),
          f = w < 0 ? [ba, nx].findIndex((b) => seen_(b) && !b.disabled) : w
        clearTimeout(held)
        held = 0
        to(f < 0 ? home() : f)
      }
      ;[ba, nx].forEach((b, i) => {
        on(off, b, "pointerenter", (e: any) => {
          if (b.disabled || e.pointerType === "touch") return
          hov = i
          V.to = 1
          c.go()
        })
        on(off, b, "pointerleave", () => {
          V.to = 0
          if (hov === i) hov = -1
          c.go()
        })
        on(off, b, "focus", () => {
          if (seen_(b)) to(i)
        })
        press(
          off,
          b,
          P,
          (e: any) => {
            if (b.disabled) return
            clearTimeout(held)
            put = i
            to(i)
            c.hit(...(c.spot(e) || [i ? c.W * 0.75 : c.W * 0.25, 22]), 1)
            held = setTimeout(back, STAY)
          },
          () => c.go(),
        )
      })
      on(off, el, "focusout", (e: any) => {
        if (!el.contains(e.relatedTarget) && !held && ![ba, nx].some(opened)) to(home())
      })
      const mo = new MutationObserver((m) => {
        if (m.some((x) => x.attributeName === "aria-expanded")) back()
        else if ((!held && ![ba, nx].some(opened)) || [ba, nx][O.to].disabled) to(home())
        else c.go()
      })
      for (const b of [ba, nx])
        mo.observe(b, {
          attributes: true,
          attributeFilter: ["disabled", "aria-expanded"],
          childList: true,
          characterData: true,
          subtree: true,
        })
      c.start()
      return {
        set(v: any) {
          c.set(v)
          return this
        },
        destroy() {
          off.forEach((f: any) => f())
          mo.disconnect()
          c.destroy()
        },
        piece: c,
      }
    }

    /* ---------- switch: a flat line that rises into a wave and rolls to the right ---------- */
    const toggle: any = (el: any, opt: any) => {
      const o: any = plain(opt),
        off: any = [],
        box = el.querySelector("input"),
        own: any = !el.querySelector(".light-wave-bed"),
        bed = own ? make("i", "light-wave-bed") : el.querySelector(".light-wave-bed"),
        X = spring(box.checked ? 1 : 0, 230, 0.78),
        P = spring(0, 500, 0.8),
        V = spring(0, 420, 1),
        show = () => {
          X.to = box.checked ? 1 : 0
          c.go()
        }
      if (own) box.after(bed)
      box.setAttribute("role", "switch")
      const c: any = piece(bed, o, 36, [X, P, V], (c: any) => {
        const { W, H, Q, G, b } = c,
          e = X.v,
          l = cl(e),
          w = Math.max(l, V.v * 0.3),
          A = mix(14, H - 2, e) - P.v * 3,
          s: any = 14,
          m = mix(20, 16, e),
          xe = mix(18, W - m - s - 1, e),
          p = crest(xe, m, W, A, H, s, l < 0.97),
          r = xe + m + (s * A) / H,
          top = H - A,
          end = rgb(G.track, Q.mid, l > 0.97 ? 1 : 0)
        c.v = 0.26 + Math.abs(X.u) * 0.12
        c.glow(
          p,
          mix(0.8, 1.1, b) / 1.1,
          [r - 4, H - A + 4, mix(20, 56, l), l * 1.1],
          [xe, H, 40, l * 0.69],
        )
        c.fill(
          p,
          c.run(0, W, [
            [0, rgb(G.off, Q.body, w)],
            [Math.max(0, xe), rgb(G.off2, Q.mid, w)],
            [r, rgb(G.off2, Q.mid, w)],
            [Math.min(W, r + 30), end],
            [W, end],
          ]),
          { l: 0, r: r + 4, thinL: xe - 34, k: l },
          rgb(Q.edge),
          Q.rim * l,
        )
        c.lip(p, 0, H - A, 0, H, l)
        c.leave({ p, l: xe - 10, r: xe + m, lean: (s * A) / H, top, soft: 24, reach: 0.36, k: l })
        return l > 0.01
      })
      on(off, box, "change", () => {
        show()
        c.hit(box.checked ? c.W - 24 : 24, 18, 0.9)
      })
      if (box.form) on(off, box.form, "reset", () => setTimeout(show))
      press(
        off,
        el,
        P,
        () => c.go(),
        () => c.go(),
      )
      for (const [t, v] of [
        ["pointerenter", 1],
        ["pointerleave", 0],
      ])
        on(off, el, t, (e: any) => {
          V.to = v && e.pointerType !== "touch" ? 1 : 0
          c.go()
        })
      c.start()
      return {
        set(v: any) {
          c.set(v)
          if ("on" in v) {
            box.checked = v.on
            show()
          }
          return this
        },
        sync: show,
        destroy() {
          off.forEach((f: any) => f())
          c.destroy()
          if (own) bed.remove()
        },
        piece: c,
      }
    }

    /* ---------- slider: more = taller and heavier. nothing = a flat line. what plays inside runs to the crest, stronger and quicker when there is more ---------- */
    const slider: any = (el: any, opt: any) => {
      const o: any = plain(opt),
        off: any = [],
        r = el.querySelector("input"),
        own: any = !el.querySelector(".light-wave-bed"),
        bed = own ? make("i", "light-wave-bed") : el.querySelector(".light-wave-bed"),
        num: any = own ? make("output", "") : el.querySelector("output")
      let say: any = o.sound ? el.querySelector("button") : null
      const mine: any = o.sound && !say
      if (own) r.after(bed, num)
      if (mine) {
        say = make("button", "")
        say.type = "button"
        r.before(say)
      }
      el.classList.toggle("has-sound", !!say)
      const lo = () => +(r.min || 0),
        hi = () => +(r.max || 100),
        at = () => cl((r.value - lo()) / (hi() - lo() || 1)),
        fmt = o.format || ((n: any) => n.toLocaleString()),
        X = spring(at(), 340, 0.88),
        P = spring(0, 320, 0.8),
        O = spring(0, 300, 0.9),
        V = spring(0, 260, 0.9)
      let kept: any = +r.value || lo() + (hi() - lo()) * 0.6,
        over = false
      const write: any = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
      const show = () => {
          const n = +r.value,
            q = at(),
            t = say && !q ? "Muted" : fmt(n)
          X.to = q
          if (num) num.textContent = t
          r.setAttribute("aria-valuetext", t)
          if (q) kept = n
          if (say) {
            say.setAttribute("aria-pressed", !q)
            say.setAttribute("aria-label", q ? "Mute" : "Unmute")
          }
          c.go()
          if (s) s.go()
        },
        take = (v: any, done: any) => {
          const was = r.value
          write.call(r, v)
          if (r.value !== was) r.dispatchEvent(new Event("input", { bubbles: true }))
          if (done) r.dispatchEvent(new Event("change", { bubbles: true }))
        }
      const c: any = piece(bed, o, 44, [X, P, V], (c: any) => {
        const { W, H, Q, G, b } = c,
          q = X.v,
          e = P.v,
          l = sm(q / 0.05),
          rise = Math.max(l, cl(V.v) * 0.8),
          A = Math.max(1.3, mix(1.2, mix(10, H - 4, Math.pow(cl(q), 0.7)) + e * 3, rise)),
          s: any = 18,
          m = mix(8, 18, cl(q)),
          xe = mix(12, W - m - 38, q),
          r = xe + m + (s * A) / H,
          y = H - A
        if (rise < 0.02) {
          const p = new Path2D()
          p.rect(0, H - 1.2, W, 1.2)
          c.fill(p, rgb(G.track))
          return false
        }
        const p = crest(xe, m, W, A, H, s),
          lit = mix(0.55, 1, l),
          Z = Math.max(A * 1.25, Math.min(xe, 300)),
          k = l * sm(q * 2.2)
        c.v = mix(0.14, 0.3, cl(q))
        c.glow(
          p,
          mix(0.82, 1.1, b) / 1.1,
          [r + 2, y + 7, mix(30, 104, q) + e * 16, l * mix(0.5, 1, q) * 1.1],
          [r - 10, H, mix(16, 72, q), l * 1.03 * q],
        )
        c.fill(
          p,
          c.run(0, W, [
            [0, rgb(G.track, Q.body, l * 0.9)],
            [Math.max(0, xe - 90), rgb(G.track, Q.body, lit)],
            [xe, rgb(G.track, Q.mid, lit)],
            [r, rgb(G.track, Q.mid, lit)],
            [Math.min(W, r + 70), rgb(G.track)],
            [W, rgb(G.track)],
          ]),
          {
            l: Math.max(0, xe - Z),
            r: r + 2,
            thinL: xe - Z * 0.56,
            thinR: r + 4,
            k: l * mix(0.55, 1, cl(q * 1.4)),
          },
          c.run(0, W, [
            [0, rgb(G.track, Q.edge, l)],
            [r, rgb(G.track, Q.edge, l)],
            [Math.min(W, r + 70), rgb(G.track)],
          ]),
        )
        c.lip(p, 0, y, 0, H, l * q)
        c.leave({
          p,
          l: xe - Z * 0.22,
          r: xe + m,
          lean: (s * A) / H,
          top: y,
          soft: 4 + Z * 0.34,
          reach: 0.36,
          k,
        })
        return l > 0.01
      })
      const s: any = say
        ? piece(
            say,
            Object.assign({}, o),
            44,
            [O],
            (c: any) => {
              const { Q, G, b } = c,
                q = X.v,
                e = O.v,
                y = 22,
                u = sm(q / 0.12),
                v = sm((q - 0.38) / 0.24),
                g = mx(G.off, G.off2, 0.6),
                M = mx(Q.body, Q.edge, Q.rim),
                N = mx(Q.mid, Q.edge, Q.rim),
                f = new Path2D()
              f.addPath(horn(), new DOMMatrix([1, 0, 0, 1, 0, 4.5]))
              c.glow(f, mix(0.6, 0.9, b) / 0.9, [14, y, 30, e * 0.72])
              c.fill(f, rgb(g, mx(G.rest, G.high, e), mix(0.35, 1, u)))
              if (u > 0.03) {
                const p = moon(19, y, 6.5 * u, 5.6 * u + 0.2, 2.5 * u + 0.1)
                c.glow(p, 1, [24, y, 24, u * mix(0.25, 0.8, q)])
                c.fill(p, rgb(M, N, q))
              }
              if (v > 0.03) {
                const p = moon(24.5, y, 11.5 * mix(0.5, 1, v), 8.6 * v + 0.2, 4.9 * v + 0.1)
                c.glow(p, 1, [32, y, 28, v * mix(0.25, 0.9, q)])
                c.fill(p, rgb(M, N, q))
              }
              if (u < 0.97) {
                const p = new Path2D()
                p.rect(20, y - 0.8, 16 * (1 - u), 1.6)
                c.fill(p, rgb(g, G.rest, e))
              }
              return false
            },
            { follow: [X] },
          )
        : null
      // the middle of the wave is at 16 + q (W - 53 - 10 q), so turn that round
      const put: any = (e: any, done: any) => {
        const u = bed.offsetHeight / 44,
          W = bed.offsetWidth / u,
          r0 = bed.getBoundingClientRect(),
          x: any =
            (c.flip ? r0.right - e.clientX : e.clientX - r0.left) / core.zoomed(bed, r0) / u - 16
        let q = x / (W - 58)
        for (let i = 0; i < 4; i++) q = x / (W - 53 - 10 * q)
        take(lo() + cl(q) * (hi() - lo()), done)
      }
      let from: any = null,
        held: any = false
      const near = () => {
          V.to = over || held || document.activeElement === r ? 1 : 0
          c.go()
        },
        drop = (e: any) => {
          if (from !== null && !held && e.type === "pointerup") put(e)
          if (held || (from !== null && e.type === "pointerup"))
            r.dispatchEvent(new Event("change", { bubbles: true }))
          from = null
          held = false
          P.to = 0
          near()
        }
      on(off, bed, "pointerenter", () => {
        over = true
        near()
      })
      on(off, bed, "pointerleave", () => {
        over = false
        near()
      })
      on(off, bed, "pointerdown", (e: any) => {
        if (e.button || r.disabled) return
        from = e.clientX
        P.to = 1
        r.focus({ preventScroll: true })
        if (e.pointerType !== "touch") {
          held = true
          bed.setPointerCapture(e.pointerId)
          put(e)
        }
        near()
      }) // a finger may be scrolling the page: wait until it moves sideways or lets go
      on(off, bed, "pointermove", (e: any) => {
        if (from === null) return
        if (!held && Math.abs(e.clientX - from) > 4) {
          held = true
          bed.setPointerCapture(e.pointerId)
        }
        if (held) put(e)
      })
      on(off, bed, "pointerup", drop)
      on(off, bed, "pointercancel", drop)
      on(off, r, "input", show)
      on(off, r, "focus", near)
      on(off, r, "blur", near)
      if (r.form) on(off, r.form, "reset", () => setTimeout(show))
      if (say) {
        on(off, say, "click", () => take(at() ? lo() : kept, true))
        let h = false,
          f = false
        const lift = () => {
          O.to = h || f ? 1 : 0
          s.go()
        }
        on(off, say, "pointerenter", () => {
          h = true
          lift()
        })
        for (const t of ["pointerleave", "pointercancel"])
          on(off, say, t, () => {
            h = false
            lift()
          })
        on(off, say, "focus", () => {
          f = say.matches(":focus-visible")
          lift()
        })
        on(off, say, "blur", () => {
          f = false
          lift()
        })
      }
      c.start()
      if (s) s.start()
      show()
      X.jump(X.to)
      return {
        set(v: any) {
          c.set(v)
          if (s) s.set(v)
          if ("value" in v) {
            write.call(r, v.value)
            show()
          }
          return this
        },
        sync: show,
        destroy() {
          off.forEach((f: any) => f())
          c.destroy()
          if (s) s.destroy()
          if (own) {
            bed.remove()
            num.remove()
          }
          if (mine) say.remove()
          el.classList.remove("has-sound")
        },
        piece: c,
        speaker: s,
      }
    }

    /* ---------- colors: the choices are one wave, the chosen one is its crest. the last one is any color you like ---------- */
    const NAMES: any = {
      silver: "Silver",
      ice: "Electric blue",
      cobalt: "Blue",
      argon: "Violet",
      hydrogen: "Pink",
      neon: "Red",
      sodium: "Amber",
      barium: "Lime",
      mercury: "Mint",
    }
    const colors: any = (el: any, opt: any) => {
      const K = (opt && opt.colors) || Object.keys(NAMES),
        o: any = plain(Object.assign({ own: true, value: K[1] || K[0], names: {} }, opt)),
        off: any = [],
        N = K.length + (o.own ? 1 : 0),
        LEAN = 14,
        X = spring(0, 300, 0.82, 0.001),
        O = spring(0, 300, 0.9),
        Z = spring(0, 300, 0.9, 0.001),
        name = (v: any) => o.names[v] || NAMES[v] || (v[0] === "#" ? v.toUpperCase() : v)
      let now: any = 0,
        custom: any = null,
        T0: any = [],
        T1: any = []
      const el_: any = make("div", "light-wave-hand")
      const list: any = K.map((v: any, i: any) => {
          const b = make("button", "")
          b.type = "button"
          b.setAttribute("role", "radio")
          b.setAttribute("aria-label", name(v))
          on(off, b, "click", () => go(i, v, true))
          el_.append(b)
          return b
        }),
        own: any = o.own ? make("label", "", '<input type="color" value="#ff7a3d"><i></i>') : null,
        inp: any = own && own.firstChild
      if (own) {
        inp.setAttribute("aria-label", o.names.own || "Your own color")
        el_.append(own)
      }
      el.append(el_)
      const role = el.getAttribute("role")
      if (!role) el.setAttribute("role", "radiogroup")
      const go: any = (i: any, v: any, tell: any) => {
          now = i
          X.to = i
          X.z = i && i < N - 1 ? 0.82 : 1
          o.value = v
          list.forEach((b: any, j: any) => {
            b.setAttribute("aria-checked", j === i)
            b.tabIndex = j === i || (i >= K.length && !j) ? 0 : -1
          })
          if (own) own.classList.toggle("is-on", i === N - 1)
          c.set({ color: v })
          if (tell && o.onChange) o.onChange(v)
        },
        dye = (g: any, v: any) => {
          custom = [custom ? custom[1] : theme(v, g), theme(v, g)]
        },
        choose: any = (v: any, tell: any) => {
          const i = K.indexOf(v)
          if (i >= 0) return go(i, v, tell)
          if (!own) return
          const hex =
            "#" +
            core
              .exact(v)
              .map((n: any) =>
                Math.round(n * 255)
                  .toString(16)
                  .padStart(2, "0"),
              )
              .join("")
          inp.value = hex
          dye(c.G1 || behind(el), hex)
          go(N - 1, hex, tell)
        }
      const wide = (c: any) => Math.min(100, c.W * 0.26),
        c: any = piece(
          el,
          Object.assign(o, { color: o.value }),
          44,
          [X, O, Z],
          (c: any) => {
            const { W, H, Q, G, b, gt } = c,
              WIDE = wide(c),
              w = (W - LEAN - WIDE) / (N - 1),
              xs = cl(X.v, 0, N - 1),
              e = O.v,
              wt = (i: any) => Math.max(0, 1 - Math.abs(i - xs)),
              l = xs * w,
              a = l + 24,
              z = l + WIDE - 24,
              p = wave(W, a, z, H, LEAN, 30, 9, 9),
              M = (a + z) / 2
            let at = 0,
              hot = [0, 0, 0],
              far = [0, 0, 0]
            c.v = 0.26
            c.glow(p, mix(0.7, 1, b), [z + LEAN + 3, 3, 48, 1], [a - 3, H - 3, 48, 1])
            for (let i = 0; i < N; i++) {
              const a0 = at + (i ? 1.5 : 0),
                n = wt(i)
              at += w + (WIDE - w) * n
              const e0 = at - (i < N - 1 ? 1.5 : 0),
                t =
                  i < K.length
                    ? gt < 1 && T0[i]
                      ? lerp(T0[i], T1[i], gt)
                      : T1[i]
                    : custom && custom[1],
                q = new Path2D()
              if (n > 0) {
                const u = t || Q
                hot = hot.map((v, j) => v + u.hot[j] * n)
                far = far.map((v, j) => v + u.far[j] * n)
              }
              q.moveTo(a0, H)
              q.lineTo(a0 + LEAN, 0)
              q.lineTo(e0 + LEAN, 0)
              q.lineTo(e0, H)
              q.closePath()
              const st = t
                ? rgb(t.body, mx(t.flat, t.core, Q.play), n)
                : c.run(
                    a0,
                    e0 + LEAN,
                    ["hydrogen", "neon", "sodium", "barium", "mercury", "ice", "argon"].map(
                      (k, j) => [mix(a0, e0 + LEAN, j / 6), rgb(n255(L.colors[k].fill))],
                    ),
                  )
              c.on(q, (x: any) => {
                c.fill(p, st, t && { l: l - 6, r: l + WIDE + LEAN, k: n }, null)
                const rim = t ? mix(cl((1.3 - ratio(t.body, G.page)) / 0.1), t.rim, n) : 0
                if (rim > 0.01) {
                  x.save()
                  x.clip(p)
                  x.globalAlpha = rim
                  x.strokeStyle = rgb(t.edge)
                  x.lineWidth = 2.4
                  x.stroke(p)
                  x.stroke(q)
                  x.restore()
                }
                const up = 5 * e * Math.exp(-(((i - Z.v) / 0.7) ** 2)) * (1 - n)
                if (up > 0.05) {
                  const k = new Path2D()
                  k.rect(-9, H - 9 - up, M + 9, 9 + up)
                  k.rect(M, 0, W + 9 - M, 9 + up)
                  c.outside(p, (x: any) => {
                    x.fillStyle = st
                    x.fill(k)
                  })
                }
              })
            }
            c.leave({ p, l: a - 22.5, r: z, lean: LEAN, soft: 2, reach: 0.36, hot, far })
            return true
          },
          {
            repage: () => {
              eyeT()
            },
            measure: () => {
              el_.style.setProperty(
                "--wide",
                (Math.min(100, (el.offsetWidth / (el.offsetHeight / 44)) * 0.26) *
                  el.offsetHeight) /
                  44 +
                  "px",
              )
            },
          },
        )
      const eyeT = () => {
        T0 = T1
        const g = behind(el)
        T1 = K.map((k: any) => theme(k, g))
        if (custom) dye(g, inp.value)
      }
      eyeT()
      if (own) {
        on(off, inp, "input", () => {
          dye(c.G1, inp.value)
          go(N - 1, inp.value, true)
        })
        on(off, inp, "click", () => {
          if (custom) go(N - 1, inp.value, true)
        })
      }
      ;[...list, own].forEach((b, i) => {
        if (b)
          on(off, b, "pointerenter", (e: any) => {
            if (e.pointerType === "touch") return
            if (O.v < 0.05) Z.jump(i)
            Z.to = i
            O.to = 1
            c.go()
          })
      })
      on(off, el, "pointerleave", () => {
        O.to = 0
        c.go()
      })
      on(off, el, "keydown", (e: any) => {
        const n = K.length,
          d = key(e, {
            ArrowRight: rtl(el) ? -1 : 1,
            ArrowLeft: rtl(el) ? 1 : -1,
            ArrowDown: 1,
            ArrowUp: -1,
          }),
          j =
            e.key === "Home" ? 0 : e.key === "End" ? n - 1 : d ? (Math.min(now, n) + d + n) % n : -1
        if (j < 0 || e.target === inp) return
        e.preventDefault()
        go(j, K[j], true)
        list[j].focus()
      })
      c.start()
      choose(o.value)
      X.jump(X.to)
      return {
        set(v: any) {
          const n = Object.assign({}, v)
          delete n.color
          c.set(n)
          if ("value" in v && v.value !== undefined) choose(v.value)
          return this
        },
        get value() {
          return o.value
        },
        destroy() {
          off.forEach((f: any) => f())
          c.destroy()
          el_.remove()
          if (!role) el.removeAttribute("role")
        },
        piece: c,
      }
    }

    L.wave = { tabs, actions, edge, arrow, pair, toggle, slider, colors }
  }
  return root.Light.wave
}
