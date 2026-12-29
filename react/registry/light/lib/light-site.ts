// Nordinary, MIT licence, (c) 2026 Hamza Atabrour
// The pieces of a website, all standing on one line. No dependencies. They draw only what is on the screen.

import { waveCore } from "@/registry/light/lib/light-wave"
import { roomsCore } from "@/registry/light/lib/light-rooms"

/* eslint-disable @typescript-eslint/no-explicit-any */
export type SiteOptions = {
  /** A ready-made name or any CSS color. */
  color?: string
  /** Other names for the ready-made colors, for the piece that shows them. */
  names?: Record<string, string>
  /** Somebody took another color from the color piece. */
  onColor?: (color: string) => void
}
export type SiteHandle = {
  set: (options: { color?: string }) => SiteHandle
  /** Draws the line again. It does that by itself when the page changes its size. */
  lay: () => void
  destroy: () => void
  readonly color: string
  /** Done when the page can be seen. */
  readonly ready: Promise<void>
}

let made: any = null
/** Puts the line and its light on a page. The sections are its direct children. Call it in the browser, after they are on the page. */
export function createSite(main: HTMLElement, options: SiteOptions = {}): SiteHandle {
  made ??= start()
  return made(main, options)
}

function start() {
  const root: any = { Light: roomsCore() }
  waveCore()
  {
    const L = root.Light,
      core = L.core,
      M = Math,
      NS = "http://www.w3.org/2000/svg"
    const cl = (x: any, a = 0, b = 1) => M.min(b, M.max(a, x)),
      mix = (a: any, b: any, t: any) => a + (b - a) * t,
      mx = (a: any, b: any, t: any) => a.map((v: any, i: any) => mix(v, b[i], t)),
      ease = (t: any) => ((t = cl(t)), t * t * (3 - 2 * t)),
      f1 = (n: any) => M.round(n * 100) / 100,
      css = (v: any) => `rgb(${v.map((x: any) => M.round(x * 255)).join(" ")})`
    const lum = (c: any) => {
      const [r, g, b] = c.map((v: any) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const node = (tag: any, at: any = {}, parent?: any) => {
      const n = document.createElementNS(NS, tag)
      for (const k in at) n.setAttribute(k, at[k])
      if (parent) parent.append(n)
      return n
    }
    // new words in the same text node: whoever wrote the page (React, for one) still finds it
    const write = (n: any, words: any) => {
      const t = n.firstChild
      if (t && t.nodeType === 3 && n.childNodes.length === 1) t.data = words
      else n.textContent = words
    }

    /* ---------- one drawing program for all lights of the page ---------- */
    const VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}",
      FS = `precision highp float;varying vec2 v;
uniform vec2 S,src;uniform vec4 step_,ends;uniform float back,dpr,wall,rad,H,t,b,mh,len,far_,front,hug,wide,px_,near,amt,paper;uniform vec3 deep0,hot0,deep1,hot1;uniform sampler2D mask;float edge_;
float rnd(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 m(vec2 q){return q.y>mh||q.y<0.?vec3(0.):texture2D(mask,vec2(q.x/S.x,q.y/mh)).rgb;}
float thin;
// where the step ends. x = how far from the side line, y = how far below the step. kind 1: the line comes down from above, 2: it goes on down, 0: it runs off the page
float corner(float x,float y,float kind,float D){if(kind>1.5){vec2 q=rad-vec2(x,y);return x<0.?-1.:x<rad&&y<rad?min(D,rad-length(q)):D;}if(kind>.5&&x<rad){vec2 q=vec2(rad-x,y+rad);thin=smoothstep(.02,1.,q.y/max(length(q),1.));return q.y<0.&&q.x<rad?-1.:length(q)-rad;}return D;}
vec2 light(vec2 p){float y=max(p.y,0.),h=0.,s=p.x+y,on=smoothstep(front+20.,front-340.,s);edge_=p.y;
 if(hug>0.){float X=back>.5?S.x-p.x:p.x;vec2 d=vec2(X-wall,abs(p.y-H*.5)-H*.5)+rad;float D=-(length(max(d,0.))+min(max(d.x,d.y),0.)-rad);thin=1.;
  if(step_.x>0.){float w=step_.w+y*.7,top=step_.z+step_.y*(1.-smoothstep(step_.x-w,step_.x+w,p.x));D=corner(p.x-ends.x,p.y-step_.z-step_.y,ends.y,y-top);D=corner(ends.z-p.x,p.y-step_.z,ends.w,D);y=max(D,0.);}
  edge_=min(edge_,D);if(D<0.)return vec2(0.);
  h=hug*thin*(step_.x>0.?1.:pow(clamp(1.-y/H,0.,1.),1.25)*smoothstep(0.,S.x*.42,X))*(.86+.2*b)*(.75*exp(-D*D/9.)+.36*exp(-D/9.)+.2*exp(-D/34.)+.085*exp(-D/105.)+wide*(.5*exp(-D/(30.*(.9+.2*b)))+.24*exp(-D/(62.*(.86+.28*b))))*(.78+.22*sin(p.x*.0042+t*.33)*sin(p.x*.0017-t*.21+1.)));}
 float a=min(y*.03,2.6),w=(sin(y*.07-t*.9)+.5*sin(y*.036+t*.5+p.x*.005))*a;vec2 q=vec2(p.x+w,y*1.12);vec3 c=m(q),n=m(vec2(q.x,max(q.y,1.))); // the light is the thing itself, turned over. clear at the line, softer the deeper it lies
 float R=len*(.94+.12*b),r=mix(c.r,c.g,smoothstep(2.,R*.55,y))*exp(-pow(y/R,1.3));
 vec3 w0=(m(vec2(p.x,10.))*2.+m(vec2(p.x-34.,16.))+m(vec2(p.x+34.,16.))+m(vec2(p.x-90.,16.))+m(vec2(p.x+90.,16.)))/6.;float pour=w0.g*exp(-y/far_)*(.86+.28*b);
 float pool=near*exp(-pow((p.x-px_)/210.,2.)),run=1.-smoothstep(src.y-240.,src.y,abs(s-src.x)),z=(r*.94+pour*.46)*(1.+.16*pool);
 return vec2((h+z)*on*amt,clamp(max(max(run,pool),clamp(w0.b/max(w0.g,.02),0.,1.)*z/(z+h+.001)),0.,1.));}
// on black the light is light, on white it is color that gets thinner
vec4 ramp(vec2 l){float k=smoothstep(0.,1.1,l.x);vec3 dp=mix(deep0,deep1,l.y),ht=mix(hot0,hot1,l.y),tint=dp/max(max(dp.r,dp.g),dp.b);if(paper>.5)return vec4(mix(dp,ht,k*k)*k,k);vec3 o=ht*mix(tint,vec3(1.),k*k)*k;return vec4(o,max(max(o.r,o.g),o.b));}
void main(){const float R=.70710678;mat2 X=mat2(R,-R,R,R);float C=3.5*dpr;vec2 f=vec2(v.x,1.-v.y)*S*dpr,rf=X*(f-.5),id=floor(rf/C),q=(rf-(id+.5)*C)/C,ct=((id+.5)*C)*X+.5;
 vec2 p=light(f/dpr);float e_=edge_;vec2 c=light(ct/dpr);c.x=clamp(c.x,p.x*.5,p.x*1.8);float end=smoothstep(S.y,S.y-24.,f.y/dpr);
 float melt=smoothstep(.1,.98,c.x),z=mix(.215,.46,sqrt(melt)),blob=exp(-dot(q,q)/(2.*z*z)),am=.86*mix(1.,.3,melt)*smoothstep(0.,7.,e_); // a dot on a sharp edge bites a notch into it: dots begin where the edge is already soft
 float l=mix(p.x,c.x*blob/(6.2832*z*z),am);l+=(rnd(floor(f)+.5)+rnd(floor(f)+91.5)-1.)*(.006+.022*sqrt(max(p.x,0.))*(1.-.6*melt))*step(.002,p.x);gl_FragColor=ramp(vec2(max(l*end,0.),p.y));}`
    const pages = new Set<any>()
    let G: any = null
    const gpu = () => {
      if (G) return G.gl ? G : null
      const cv = document.createElement("canvas"),
        gl: any = cv.getContext("webgl", {
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          depth: false,
          powerPreference: "low-power",
        })
      if (!gl) {
        G = {}
        return null
      }
      const P = gl.createProgram()
      for (const [k, s] of [
        [gl.VERTEX_SHADER, VS],
        [gl.FRAGMENT_SHADER, FS],
      ]) {
        const o: any = gl.createShader(k)
        gl.shaderSource(o, s)
        gl.compileShader(o)
        gl.attachShader(P, o)
      }
      gl.linkProgram(P)
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) {
        G = {}
        return null
      }
      gl.useProgram(P)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const a: any = gl.getAttribLocation(P, "p")
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
      const at: any = {}
      cv.addEventListener("webglcontextlost", (e) => {
        e.preventDefault()
        G = null
        setTimeout(() => {
          for (const p of pages) p.lay()
        }, 60)
      }) // the graphics card was taken away: ask for a new one
      return (G = {
        cv,
        gl,
        u: (n: any, ...x: any) => {
          const l: any = n in at ? at[n] : (at[n] = gl.getUniformLocation(P, n))
          if (l) gl["uniform" + x.length + "f"](l, ...x)
        },
      })
    }
    let pads: any = null
    const PADS = () => {
      if (pads) return pads
      const pic = document.createElement("canvas"),
        one = document.createElement("canvas"),
        ruler = document.createElement("canvas")
      return (pads = {
        pic,
        one,
        pX: pic.getContext("2d", { alpha: false }),
        oX: core.flat2d(one),
        pen: core.flat2d(ruler),
      })
    }
    const fontOf = (el: any) => {
        const s: any = getComputedStyle(el)
        return `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
      },
      measure = (font: any, words: any) => {
        const { pen } = PADS()
        pen.font = font
        return pen.measureText(words)
      }
    const breath = (t: any) => {
      const q: any = (t / 5800) % 1
      return q < 0.4 ? ease(q / 0.4) : q < 0.94 ? 1 - ease((q - 0.4) / 0.54) : 0
    }

    /* ---------- one page: its clock, its lights, and everything that has to be put back at the end ---------- */
    const stage = (main: any, opt: any) => {
      const jobs = new Map(),
        lamps = new Set<any>()
      let raf = 0,
        then = 0
      const s: any = {
        main,
        opt,
        gone: false,
        flip: false,
        white: false,
        calm: L.calm || !!main.closest('[data-light-motion="off"]'),
        ground: [0, 0, 0],
        ink: null,
        silver: null,
        run: 0,
        span: 0,
        kin: [],
        off: [],
        lamps,
        id: "site" + ++count,
      }
      // a light is drawn 30 times a second, and every time while it moves
      const wake = (s.wake = () => {
        if (!raf && !document.hidden && !s.gone) raf = requestAnimationFrame(beat)
      })
      const beat = (now: any) => {
        raf = 0
        const moved = new Set(jobs.keys())
        for (const [k, j] of [...jobs]) {
          if (j.fresh) j.fresh = false
          else j.at += M.min(now - then, 34)
          const t = cl(j.at / j.ms)
          j.fn(t)
          if (t >= 1 && jobs.get(k) === j) {
            jobs.delete(k)
            if (j.end) j.end()
          }
        }
        then = now
        const seen = [...lamps].filter((l) => l.near)
        for (const l of seen)
          if (
            moved.has(l.U) ||
            (l.keys && l.keys.some((k: any) => moved.has(k))) ||
            now - (l.last || 0) > 31
          ) {
            l.last = now
            l.draw(s.calm ? 0 : now / 1000, s.calm ? 0.5 : breath(now))
          }
        if (jobs.size || (!s.calm && seen.length)) wake()
      }
      // runs fn(0..1) for so many milliseconds and is over. the same key again takes over from the one before
      s.move = (key: any, ms: any, fn: any, end: any) => {
        if (s.calm) {
          fn(1)
          if (end) end()
          wake()
          return
        }
        jobs.set(key, { at: 0, ms, fn, end, fresh: true })
        wake()
      }
      s.slide = (o: any, k: any, to: any, ms: any) => {
        const a: any = o[k]
        if (a !== to)
          s.move(o, ms, (t: any) => {
            o[k] = mix(a, to, ease(t))
          })
      }
      // runs fn when the page has settled: everything is prepared and three pictures in a row came in time. at most 0.7 seconds
      s.quiet = (fn: any) => {
        const t0 = performance.now()
        let l: any = 0,
          n = 0
        const look: any = (t: any) => {
          if (s.gone) return
          n = l && t - l < 24 ? n + 1 : 0
          l = t
          if (n > 2 || t - t0 > 700) fn()
          else requestAnimationFrame(look)
        }
        ;(window.requestIdleCallback || setTimeout)(() => requestAnimationFrame(look), {
          timeout: 300,
        })
      }
      s.on = (el: any, names: any, f: any, o: any) => {
        for (const n of names.split(" ")) {
          el.addEventListener(n, f, o)
          s.off.push(() => el.removeEventListener(n, f, o))
        }
      }
      // what the page looked like before: class, style and state of these things come back at the end
      s.keep = (...list: any) => {
        for (const n of list) {
          const was = ["class", "style", "aria-pressed"].map((k) => [k, n.getAttribute(k)])
          s.off.push(() => {
            for (const [k, v] of was)
              if (v === null) n.removeAttribute(k)
              else n.setAttribute(k, v)
          })
        }
      }
      s.add = (n: any) => {
        s.off.push(() => n.remove())
        return n
      }
      // where something stands, counted from the side where reading starts
      s.rel = (n: any, box: any) => {
        const a: any = n.getBoundingClientRect(),
          b: any = box.getBoundingClientRect()
        return {
          x: s.flip ? b.right - a.right : a.left - b.left,
          y: a.top - b.top,
          w: a.width,
          h: a.height,
        }
      }
      const whose: any = new Map(),
        eye = new IntersectionObserver(
          (es) => {
            for (const e of es) {
              const l: any = whose.get(e.target)
              l.near = e.isIntersecting
              if (l.near && !l.seen && l.wait) {
                l.seen = true
                l.wait()
              }
            }
            wake()
          },
          { rootMargin: "40px 0px -8% 0px" },
        )
      s.off.push(() => eye.disconnect())
      // a light under something. U = its numbers. mask(height, paint) = what stands above it, painted with y = 0 on the line and up = minus. paint(x, chosen) paints the chosen things only when chosen is true
      s.lamp = (parent: any, U: any) => {
        const cv = document.createElement("canvas"),
          x: any = core.flat2d(cv)
        let w = 0,
          h: any = 0,
          d: any = 1,
          mine: any = null,
          tex: any = null
        cv.className = "site-lamp"
        cv.setAttribute("aria-hidden", "true")
        parent.append(s.add(cv))
        const have = () => {
          const g = gpu(),
            gl: any = g && g.gl
          if (!g || mine === g) return g
          mine = g
          tex = gl.createTexture()
          gl.bindTexture(gl.TEXTURE_2D, tex)
          for (const [k, v] of [
            ["WRAP_S", "CLAMP_TO_EDGE"],
            ["WRAP_T", "CLAMP_TO_EDGE"],
            ["MIN_FILTER", "LINEAR"],
            ["MAG_FILTER", "LINEAR"],
          ])
            gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v])
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            1,
            1,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            new Uint8Array([0, 0, 0, 255]),
          )
          return g
        }
        const o: any = {
          cv,
          U: Object.assign(
            {
              wall: 9e4,
              rad: 1,
              H: 9e4,
              mh: 1,
              len: 80,
              far: 60,
              front: 1e6,
              hug: 0,
              wide: 0,
              px: 0,
              near: 0,
              amt: 1,
              src: 0,
              run: 0,
              step: null,
              ends: [0, 0, 0, 0],
              back: 0,
            },
            U,
          ),
          near: false,
          place(X: any, Y: any, W: any, H: any) {
            cv.style.cssText = `${s.flip ? "right" : "left"}:${X}px;top:${Y}px;width:${W}px;height:${H}px`
            const D = M.min(devicePixelRatio, core.weak() ? 1 : 2)
            if (w === W && h === H && d === D) return
            w = W
            h = H
            d = D
            cv.width = M.round(W * d)
            cv.height = M.round(H * d)
          },
          mask(mh: any, paint: any, k = 0.5) {
            const g = have()
            if (!g || !w) return
            const gl: any = g.gl,
              { pic, one, pX, oX } = PADS()
            o.U.mh = mh
            const W = M.max(2, M.round(w * k)),
              H = M.max(2, M.round(mh * k))
            for (const c of [pic, one])
              if (c.width !== W || c.height !== H) {
                c.width = W
                c.height = H
              }
            pX.globalCompositeOperation = "source-over"
            pX.filter = "none"
            pX.fillStyle = "#000"
            pX.fillRect(0, 0, W, H)
            pX.globalCompositeOperation = "lighter"
            const put = (color: any, blur: any, chosen: any) => {
              oX.setTransform(1, 0, 0, 1, 0, 0)
              oX.globalCompositeOperation = "source-over"
              oX.clearRect(0, 0, W, H)
              oX.setTransform(k, 0, 0, -k, 0, 0)
              oX.fillStyle = "#fff"
              const image = paint(oX, chosen)
              oX.setTransform(1, 0, 0, 1, 0, 0)
              oX.globalCompositeOperation = "source-over"
              if (image === "image") {
                oX.globalCompositeOperation = "destination-over"
                oX.fillStyle = "#000"
                oX.fillRect(0, 0, W, H)
                oX.globalCompositeOperation = "multiply"
              } else oX.globalCompositeOperation = "source-in"
              oX.fillStyle = color
              oX.fillRect(0, 0, W, H)
              pX.filter = `blur(${blur * k}px)`
              pX.drawImage(one, 0, 0)
            }
            put("#f00", 1.2, false)
            put("#0f0", 11, false)
            put("#00f", 11, true)
            pX.filter = "none"
            gl.bindTexture(gl.TEXTURE_2D, tex)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic)
          },
          draw(t: any, b: any) {
            const g = have()
            if (!g || !w) return
            if (o.U.amt < 0.004) {
              if (o.lit) {
                x.clearRect(0, 0, cv.width, cv.height)
                o.lit = false
              }
              return
            }
            o.lit = true
            const gl: any = g.gl,
              W = cv.width,
              H = cv.height,
              c = g.cv,
              u = g.u,
              q: any = o.U
            if (core.GECKO || core.soft()) {
              const a: any = M.ceil(W / 64) * 64,
                b_ = M.ceil(H / 32) * 32
              if (c.width !== a || c.height !== b_) {
                c.width = a
                c.height = b_
              }
            } else if (c.width < W || c.height < H) {
              c.width = M.max(c.width, W)
              c.height = M.max(c.height, H)
            }
            gl.viewport(0, 0, W, H)
            gl.bindTexture(gl.TEXTURE_2D, tex)
            u("S", w, h)
            u("src", q.src, q.run)
            u("step_", ...(q.step || [0, 0, 0, 1]))
            u("ends", ...q.ends)
            u("back", q.back)
            u("dpr", d)
            u("t", t)
            u("b", b)
            u("far_", q.far)
            u("px_", q.px)
            u("paper", s.white ? 1 : 0)
            for (const n of [
              "wall",
              "rad",
              "H",
              "mh",
              "len",
              "front",
              "hug",
              "wide",
              "near",
              "amt",
            ])
              u(n, q[n])
            u("deep0", ...s.silver.deep)
            u("hot0", ...s.silver.hot)
            u("deep1", ...s.ink.deep)
            u("hot1", ...s.ink.hot)
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
            x.clearRect(0, 0, W, H)
            x.drawImage(c, 0, c.height - H, W, H, 0, 0, W, H)
          },
        }
        s.off.push(() => {
          if (mine && mine === G) mine.gl.deleteTexture(tex)
        })
        eye.observe(cv)
        whose.set(cv, o)
        lamps.add(o)
        return o
      }
      s.on(document, "visibilitychange", wake)
      s.stop = () => {
        s.gone = true
        cancelAnimationFrame(raf)
        jobs.clear()
        s.kin.forEach((k: any) => k.destroy())
        s.off.reverse().forEach((f: any) => f())
      }
      return s
    }
    let count = 0

    /* ---------- shapes. each one is one curve, right at every size ---------- */
    // our wave, the same one as in the tabs: the line comes in low, scoops up into a leaning edge, cuts a sharp corner and leaves high. LEAN = how far it leans for its height
    const LEAN = 0.364,
      lean = (h: any) => h * LEAN,
      scoop = (h: any) => M.min(h * 0.77, 66)
    // a path through points. a third number makes a corner round
    const bend = (P: any, shut?: any) =>
      P.map(([x, y, r]: any, i: any) => {
        if (!r) return `${i ? "L" : "M"}${f1(x)} ${f1(y)}`
        const p = P[i - 1],
          n = P[(i + 1) % P.length],
          u = [p[0] - x, p[1] - y],
          v = [n[0] - x, n[1] - y],
          U: any = M.hypot(...u) || 1,
          V = M.hypot(...v) || 1,
          half = M.tan(M.acos(cl((u[0] * v[0] + u[1] * v[1]) / U / V, -1, 1)) / 2) || 1,
          t = M.min(r / half, U * 0.98, V * 0.98),
          k = f1(t * half)
        return `L${f1(x + (u[0] / U) * t)} ${f1(y + (u[1] / U) * t)}A${k} ${k} 0 0 ${u[0] * v[1] - u[1] * v[0] < 0 ? 1 : 0} ${f1(x + (v[0] / V) * t)} ${f1(y + (v[1] / V) * t)}`
      }).join("") + (shut ? "Z" : "")
    // the lit body between the low line and the high one. a and b = its foot, l and r = how far its ends run out into the line, turn = mirrored in a page this wide
    const wave = (a: any, b: any, y: any, h: any, l: any, r: any, turn?: any) => {
      const s: any = lean(h),
        n = M.min(h * 0.055, 5),
        w = 0.75,
        R = scoop(h),
        P = [
          [a - l, y + w],
          [a - l, y - w],
          [a + (s * n) / h, y - n, R],
          [a + s, y - h - w, 3],
          [b + s + r, y - h - w],
          [b + s + r, y - h + w],
          [b + s * (1 - n / h), y - h + n, R],
          [b, y + w, 3],
        ]
      return bend(turn ? P.map(([x, y, r]) => [turn - x, y, r]) : P, true)
    }
    const climb = (x: any, a: any, b: any) => {
      const s: any = lean(a - b)
      return [
        [x - s / 2, a, scoop(a - b)],
        [x + s / 2, b, 3],
      ]
    } // one step of the line without a body
    const inkSvg = (el: any, s: any) => {
      const n = node("svg", { "aria-hidden": "true" })
      n.classList.add("site-ink")
      el.append(s.add(n))
      return n
    }
    // a button that is a piece of the line. gives back a function: height in, shape out
    const lit = (b: any, s: any) => {
      const n = node("svg", { "aria-hidden": "true" }),
        p = node("path", { class: "a", fill: `url(#${s.id}-silver)` }, n),
        q: any = node("path", { class: "b", fill: `url(#${s.id}-ink)` }, n)
      b.prepend(s.add(n))
      return (h: any, l: any, r: any) => {
        const z = b.offsetWidth - lean(h),
          d: any = wave(0, z, h, h, l, r)
        p.setAttribute("d", d)
        q.setAttribute("d", d)
        return wave(0, z, h, h, 0, 0)
      }
    }
    const ends = (q: any, c: any) => [
        M.max(0, M.min(q.h * 2.4, q.x - c.x0)),
        M.max(0, M.min(q.h * 2.4, c.x1 - q.x - q.w)),
      ],
      step = (q: any, c: any) => {
        const [l, r] = ends(q, c)
        return {
          l: c.H,
          r: c.H - q.h,
          d: `M${c.x0} ${c.H}L${f1(q.x - l + 3)} ${c.H}M${f1(q.x + q.w + r - 3)} ${f1(c.H - q.h)}L${c.x1} ${f1(c.H - q.h)}`,
        }
      } // the line of a section with a button: low before it, high after it
    // letters painted into the light of a mirrored page are turned back
    const letters = (s: any, x: any, font: any, words: any, at: any) => {
      x.font = font
      x.textAlign = "left"
      if (s.flip) {
        x.save()
        x.translate(at + x.measureText(words).width, 0)
        x.scale(-1, 1)
        x.fillText(words, 0, 0)
        x.restore()
      } else x.fillText(words, at, 0)
    }
    const tabAt = (tabs: any, j: any) =>
      typeof j === "number"
        ? j
        : [...tabs.querySelectorAll("button")].findIndex(
            (b) =>
              b.getAttribute("aria-selected") === "true" ||
              b.getAttribute("aria-checked") === "true",
          )
    const only = (list: any, i: any) =>
      list.forEach((n: any, j: any) => n.classList.toggle("is-on", j === i))

    /* ---------- the sections. make(el, s) returns { run(c), done(c) }. run = the bottom line from left to right, done = the light under it
   c: W width, V height of the window, ph phone, m margin, w where the side line runs, R its corner, H height of the section, x0 and x1 the ends of a straight run, side = the line comes in on the right, prev and next = the sections around it ---------- */
    const straight = (c: any) => ({ l: c.H, r: c.H, d: `M${c.x0} ${c.H}L${c.x1} ${c.H}` }),
      PARTS: any = {
        // the big word. its feet are flat, so it stands on the line
        word(el: any, s: any) {
          const h: any = el.querySelector("h1,h2"),
            svg = inkSvg(el, s),
            l: any = s.lamp(el, { hug: 1, front: s.calm ? 1e6 : -340 })
          svg.classList.add("site-letters")
          s.keep(el)
          l.keys = ["open", "pool", "run"]
          const set = (v: any) => {
            l.U.front = v
            svg.style.setProperty("--at", v + "px")
          }
          let ptr: any = 0,
            begun: any = false,
            f = "",
            fs = 0,
            up = 0,
            at: any = 0,
            down = 0,
            word: any = "",
            near: any = null
          s.on(el, "pointermove", (e: any) => {
            if (e.pointerType !== "mouse") return
            const r: any = el.getBoundingClientRect(),
              X: any = s.flip ? r.right - e.clientX : e.clientX - r.left
            if (l.U.near < 0.02) l.U.px = X
            const a: any = l.U.px,
              n = l.U.near
            ptr = X
            s.move("pool", 260, (t: any) => {
              l.U.px = mix(a, ptr, 1 - (1 - t) ** 3)
              l.U.near = mix(n, 1, ease(t))
            })
          })
          s.on(el, "pointerleave", () => {
            const n = l.U.near
            s.move("pool", 420, (t: any) => {
              l.U.near = mix(n, 0, ease(t))
            })
          })
          return {
            lamp: l,
            size(c: any) {
              word = h.textContent.trim()
              f = getComputedStyle(h).fontFamily
              const k = measure(`400 200px ${f}`, word)
              fs = (c.W - 2 * c.m) / ((k.actualBoundingBoxRight + k.actualBoundingBoxLeft) / 200)
              up = (k.actualBoundingBoxAscent / 200) * fs
              down = M.max(0, (k.actualBoundingBoxDescent / 200) * fs)
              if (down < fs * 0.04) down = 0
              at = c.m + (k.actualBoundingBoxLeft / 200) * fs
              el.style.height = M.round((c.ph ? 74 + 44 : 72 + cl(c.V * 0.035, 18, 60)) + up) + "px"
              svg.style.height = `calc(100% + ${M.ceil(down) + 4}px)`
              svg.style.zIndex = down ? "3" : ""
              // a word with tails (g, j, p, q, y): they hang below the line, and the section below makes room for them
              const n = c.next
              if (n && near !== n) s.keep((near = n))
              if (n) {
                n.style.removeProperty("height")
                n.style.removeProperty("padding-top")
                if (down) {
                  const w = n.querySelector(".site-words"),
                    say = n.classList.contains("site-say"),
                    has = say && w ? w.offsetTop : parseFloat(getComputedStyle(n).paddingTop),
                    more = down + 26 - has
                  if (more > 0) {
                    if (say) n.style.height = n.offsetHeight + more + "px"
                    else n.style.setProperty("padding-top", has + more + "px", "important")
                  }
                }
              }
            },
            run: (c: any) => ({
              l: c.H,
              r: c.H,
              d: `M${c.prev ? c.x0 : -4} ${c.H}L${c.x1} ${c.H}`,
            }),
            done(c: any) {
              const strong = s.white ? [12 / 255, 14 / 255, 18 / 255] : [1, 1, 1],
                tone = (v: any) => css(mx(s.ground, strong, cl((v - 5) / 250))),
                st = [...Array(9)].map((_, i) => {
                  const q: any = i / 8,
                    g = M.round(M.max(0.05, 0.05 + 0.95 * ease((q - 0.02) / 0.84)) * 255)
                  return [q, tone(g), tone(M.max(g, 158))]
                })
              const gr = (id: any, j: any) =>
                `<linearGradient id="${s.id}-${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${c.H - up}" y2="${c.H}">${st.map((q) => `<stop offset="${q[0]}" stop-color="${q[j]}"/>`).join("")}</linearGradient>`
              svg.innerHTML = `<defs>${gr("g1", 1)}${gr("g2", 2)}<clipPath id="${s.id}-in"></clipPath></defs>`
              const t = (parent: any, more: any) => {
                const n = node(
                  "text",
                  {
                    x: at,
                    y: c.H,
                    "font-size": fs,
                    direction: "ltr",
                    "text-anchor": "start",
                    ...more,
                  },
                  parent,
                )
                n.style.fontFamily = f
                n.textContent = word
              }
              t(svg.querySelector("clipPath"), {})
              t(svg, { fill: `url(#${s.id}-g1)` })
              t(node("g", { "clip-path": `url(#${s.id}-in)` }, svg), {
                fill: "none",
                stroke: `url(#${s.id}-g2)`,
                "stroke-width": c.ph ? 2.4 : 5,
              })
              const next = c.next,
                room = next ? next.offsetHeight : 300,
                say = next && next.querySelector(".site-words"),
                free = say ? say.offsetTop - 26 : room * 0.6
              Object.assign(l.U, {
                wall: c.W - c.w,
                back: c.side ? 1 : 0,
                rad: c.R,
                H: room,
                len: cl(free * 0.56, 40, 180),
                far: cl(free * 0.3, 24, 80),
              })
              l.place(0, c.H, c.W, room)
              l.mask(M.min(fs * 0.8, 420), (x: any, on: any) => {
                if (on) return
                if (s.flip) {
                  x.translate(c.W, 0)
                  x.scale(-1, 1)
                }
                x.font = `400 ${fs}px ${f}`
                x.textAlign = "left"
                x.direction = "ltr"
                x.fillText(word, at, 0)
              })
              if (begun) {
                if (l.U.front > 1e5) set(1e6)
                return
              }
              begun = true
              if (s.calm) {
                set(1e6)
                return
              }
              set(-340)
              const all = c.W + room + 700,
                go: any = c.after && c.after.kind === "say" ? c.after.part.lamp : null
              if (go) go.U.amt = 0
              let there: any = false
              s.quiet(() =>
                s.move(
                  "open",
                  1250,
                  (t: any) => {
                    const v = mix(-340, all, t * (1.6 - 0.6 * t))
                    set(v)
                    if (go && !there && v > all - 700) {
                      there = true
                      s.slide(go.U, "amt", 1, 420)
                    }
                  },
                  () => set(1e6),
                ),
              )
            },
          }
        },
        // a few words and the button. pointing at the button sends its color back along the line, up to the word
        say(el: any, s: any) {
          const b: any = el.querySelector(".site-go"),
            l: any = s.lamp(el, { len: 60, far: 46 }),
            shape = b && lit(b, s)
          let word: any = null,
            span = 0
          l.keys = ["run"]
          if (b) {
            const run = (to: any) => {
              const a: any = l.U.run
              s.move("run", to ? 560 : 380, (t: any) => {
                l.U.run = mix(a, to, to ? 1 - (1 - t) ** 2 : ease(t))
                if (word) word.U.run = l.U.run
              })
            }
            s.on(b, "pointerenter focus", () => run(span))
            s.on(b, "pointerleave blur", () => run(0))
          }
          return {
            lamp: l,
            run: (c: any) => {
              if (!b) return straight(c)
              return step(s.rel(b, el), c)
            },
            done(c: any) {
              if (!b) return
              const q: any = s.rel(b, el),
                d: any = new Path2D(shape(q.h, ...ends(q, c))),
                mid = q.x + q.w / 2,
                short = c.ph && c.next && c.next.classList.contains("site-names")
              l.U.len = short ? 26 : 60
              l.U.far = short ? 14 : 46
              l.place(0, c.H, c.W, short ? 60 : 130)
              l.U.src = mid
              span = c.W * 2 + c.H + 300
              word = c.before && c.before.kind === "word" && c.side ? c.before.part.lamp : null
              if (word) word.U.src = c.W + c.H + c.W - mid
              l.mask(q.h * 1.3, (x: any, on: any) => {
                if (on) return
                x.translate(q.x, -q.h)
                x.fill(d)
              })
            },
          }
        },
        // names on the line, slowly passing. they wait when somebody points at them
        names(el: any, s: any) {
          const track = el.querySelector("ul"),
            n = track.children.length,
            l: any = s.lamp(el, { amt: 0, len: 30, far: 30 })
          s.keep(track)
          let one = 1
          const own = [...track.children],
            more = () => {
              for (const li of own) {
                const k = li.cloneNode(true)
                k.setAttribute("aria-hidden", "true")
                k.classList.remove("is-on")
                k.querySelectorAll("a,button").forEach((a: any) => {
                  a.tabIndex = -1
                })
                track.append(s.add(k))
              }
            }
          more()
          // a few names fill a wide page too: the row is repeated until it reaches the end, and one more time for the way
          const fill = (W: any) => {
            if (!n) return
            one =
              M.abs(
                track.children[n].getBoundingClientRect().left -
                  track.children[0].getBoundingClientRect().left,
              ) || 1
            for (let k = track.children.length / n; k < M.min(40, M.ceil(W / one) + 1); k++) more()
          }
          let go: any = null,
            here: any = null,
            way = -1
          s.off.push(() => {
            if (go) go.cancel()
            for (const li of track.children) li.classList.remove("is-on")
          })
          const speed = (to: any) => {
              if (!go) return
              const a: any = go.playbackRate
              s.move(track, 500, (t: any) => {
                go.playbackRate = mix(a, to, ease(t))
              })
            },
            under = () => {
              const q: any = s.rel(here, el)
              l.mask(20, (x: any) => {
                x.fillRect(q.x + 6, -9, q.w - 12, 9)
              })
            },
            follow = () => {
              if (!s.gone && l.U.amt > 0.01 && here && go && M.abs(go.playbackRate) > 0.01) {
                under()
                requestAnimationFrame(follow)
              }
            }
          const point = (li: any) => {
              speed(0)
              if (here) here.classList.remove("is-on")
              here = li
              li.classList.add("is-on")
              under()
              s.slide(l.U, "amt", 1, 260)
              follow()
            },
            leave = () => {
              s.slide(l.U, "amt", 0, 300)
              if (here) here.classList.remove("is-on")
              here = null
              speed(1)
            }
          s.on(track, "pointerover", (e: any) => {
            const li = e.target.closest("li")
            if (li && e.pointerType !== "touch") point(li)
          })
          s.on(track, "pointerleave focusout", leave)
          // by keyboard: the row stops with this name in view
          s.on(track, "focusin", (e: any) => {
            const li = e.target.closest("li")
            if (!li || !e.target.matches(":focus-visible")) return
            const w = one,
              x: any = s.flip ? track.offsetWidth - li.offsetLeft - li.offsetWidth : li.offsetLeft,
              off = x - el.clientWidth * 0.14,
              at: any = (off + w) % w,
              twin = off < 0 ? track.children[n + [...track.children].indexOf(li)] : li
            if (go) {
              go.playbackRate = 0
              go.currentTime = at * 34
            } else track.style.transform = `translateX(${way * at}px)`
            el.querySelector(":scope>div").scrollLeft = 0
            point(twin)
          })
          return {
            lamp: l,
            run: straight,
            done(c: any) {
              l.place(0, c.H, c.W, 74)
              if (go) go.cancel()
              way = s.flip ? 1 : -1
              fill(c.W)
              const w = one
              go = s.calm
                ? null
                : track.animate(
                    [{ transform: "translateX(0)" }, { transform: `translateX(${way * w}px)` }],
                    { duration: w * 34, iterations: Infinity },
                  )
            },
          }
        },
        // a picture of the real thing. it hangs from the line: low under the words, up along its side, away over its top edge. its light is the picture itself
        show(el: any, s: any) {
          const box: any = el.querySelector(".site-pic"),
            pics = [...box.querySelectorAll("img")],
            pick = el.querySelector(".light-choose"),
            l: any = s.lamp(el, { len: 120, far: 60, amt: 0 })
          s.keep(...pics)
          l.wait = () => s.slide(l.U, "amt", 1.1, 700)
          let now: any = M.max(
            0,
            pics.findIndex((p) => p.classList.contains("is-on")),
          )
          only(pics, now)
          const paint = () => {
            const im = pics[now],
              q: any = s.rel(box, el)
            if (!im || !im.complete || !im.naturalWidth) return
            l.mask(M.min(q.h, 190), (x: any, on: any) => {
              if (on) return
              const h: any = (im.naturalHeight * q.w) / im.naturalWidth
              x.save()
              x.beginPath()
              x.rect(q.x, -q.h, q.w, q.h)
              x.clip()
              x.filter = s.white ? "invert(1) brightness(1.7)" : "brightness(1.5)"
              if (s.flip) {
                x.translate(2 * q.x + q.w, 0)
                x.scale(-1, 1)
              }
              x.drawImage(im, q.x, -q.h, q.w, h)
              x.restore()
              return "image"
            })
            s.wake()
          }
          const black = pics.map((im) => im.getAttribute("src"))
          for (const im of pics) {
            s.on(im, "load", paint)
            if (im.decode) im.decode().catch(() => {})
          }
          s.off.push(() =>
            pics.forEach((im, i) => {
              if (im.dataset.white && black[i]) im.setAttribute("src", black[i])
            }),
          )
          if (pick) s.keep(pick)
          if (pick)
            s.kin.push(
              L.choose(pick, {
                onChange: (v: any) => {
                  now = cl(+v || 0, 0, pics.length - 1)
                  only(pics, now)
                  paint()
                },
              }),
            )
          return {
            lamp: l,
            tone() {
              pics.forEach((im, i) => {
                const want = (s.white && im.dataset.white) || black[i]
                if (want && im.getAttribute("src") !== want) im.setAttribute("src", want)
              })
            },
            run(c: any) {
              if (c.ph) return straight(c)
              const q: any = s.rel(box, el),
                t = q.y - 0.8
              return {
                l: c.H,
                r: t,
                d: bend([
                  [c.x0, c.H],
                  [q.x - 58, c.H, 60],
                  [q.x - 18, t, 3],
                  [c.x1, t],
                ]),
              }
            },
            done(c: any) {
              l.place(0, c.H, c.W, c.ph ? 80 : 150)
              paint()
            },
          }
        },
        // big numbers that stand on the line
        numbers(el: any, s: any) {
          const l: any = s.lamp(el, { len: 90, far: 40, amt: 0 }),
            N = [...el.querySelectorAll("b")]
          s.keep(...N)
          l.wait = () => s.slide(l.U, "amt", 1, 700)
          return {
            lamp: l,
            size() {
              N.forEach((n) => {
                n.style.marginBottom = 0
                const k = measure(fontOf(n), "0"),
                  a: any = k.fontBoundingBoxAscent,
                  d: any = k.fontBoundingBoxDescent
                n.style.marginBottom = -(n.offsetHeight - ((n.offsetHeight - a - d) / 2 + a)) + "px"
              })
            },
            run: straight,
            done(c: any) {
              l.place(0, c.H, c.W, c.ph ? 90 : 130)
              l.U.len = c.ph ? 40 : 90
              l.mask(c.ph ? 90 : 210, (x: any, on: any) => {
                if (on) return
                N.forEach((n) => {
                  const q: any = s.rel(n, el)
                  if (c.H - (q.y + q.h) <= 60) letters(s, x, fontOf(n), n.textContent, q.x)
                })
              })
            },
          }
        },
        // steps: the line is the stairs. the light lies under the step you chose
        steps(el: any, s: any) {
          const S: any = [...el.querySelectorAll(".site-step")],
            l: any = s.lamp(el, { len: 26, far: 44, amt: 0 }),
            svg = inkSvg(el, s),
            id = s.id + "-s" + s.off.length
          s.keep(el, ...S, ...S.map((b: any) => b.parentElement))
          let now: any = M.max(
              0,
              S.findIndex((b: any) => b.getAttribute("aria-pressed") === "true"),
            ),
            Y: any = [],
            X: any = [],
            flat = false,
            box: any = []
          l.wait = () => s.slide(l.U, "amt", 1, 600)
          const put = () => {
            const [a, W] = box[now]
            l.U.len = flat ? 14 : 26
            l.U.far = flat ? 12 : 44
            l.place(a, Y[now], W, flat ? 36 : 120)
            l.mask(30, (x: any) => {
              const g = x.createLinearGradient(0, 0, W, 0)
              for (const [p, a] of [
                [0, 0],
                [0.12, 1],
                [0.88, 1],
                [1, 0],
              ])
                g.addColorStop(p, `rgba(255,255,255,${a})`)
              x.fillStyle = g
              x.fillRect(0, -15, W, 15)
            })
          }
          const pick = (i: any) => {
            if (i === now) return
            S[now].setAttribute("aria-pressed", "false")
            now = i
            S[i].setAttribute("aria-pressed", "true")
            only([...svg.querySelectorAll("rect")], i)
            const a: any = l.U.amt
            s.move(
              l.U,
              130,
              (t: any) => {
                l.U.amt = mix(a, 0, t)
              },
              () => {
                put()
                s.slide(l.U, "amt", 1, 280)
              },
            )
          }
          S.forEach((b: any, i: any) => {
            b.setAttribute("aria-pressed", String(i === now))
            s.on(b, "click", () => pick(i))
          })
          const height = (c: any) => (c.ph ? 0 : cl(c.W * 0.055, 56, 96))
          return {
            lamp: l,
            size(c: any) {
              el.style.setProperty("--up", height(c) + "px")
              el.style.setProperty("--n", String(S.length))
              S.forEach((b: any, i: any) => {
                b.parentElement.style.setProperty("--i", String(i))
              })
              // few steps, or tall ones: they move down until the title has its room
              const h: any = el.querySelector("h2,h1")
              el.style.setProperty("--lift", "0px")
              if (!h || c.ph) return
              const g = document.createRange()
              g.selectNodeContents(h)
              const a: any = g.getBoundingClientRect()
              let more = 0
              for (const b of S) {
                const q: any = b.getBoundingClientRect()
                if (q.left < a.right + 30 && q.right > a.left - 30)
                  more = M.max(more, a.bottom + 34 - q.top)
              }
              el.style.setProperty("--lift", M.ceil(more) + "px")
            },
            run(c: any) {
              flat = c.ph
              const n = S.length,
                up = height(c),
                w = (c.W - 2 * c.m) / n
              if (flat) {
                Y = S.map((b: any) => {
                  const q: any = s.rel(b, el)
                  return q.y + q.h
                })
                return straight(c)
              }
              X = S.map((_: any, i: any) => (i ? c.m + w * i - 14 : c.x0)).concat(c.x1)
              Y = S.map((_: any, i: any) => c.H - i * up)
              const p = [[c.x0, c.H]]
              for (let i = 1; i < n; i++) p.push(...climb(X[i], Y[i - 1], Y[i]))
              return { l: c.H, r: Y[n - 1], d: bend([...p, [c.x1, Y[n - 1]]]) }
            },
            done(c: any) {
              svg.innerHTML = `<defs><linearGradient id="${id}"><stop offset="0" class="i0"/><stop offset=".14" class="i3"/><stop offset=".86" class="i3"/><stop offset="1" class="i0"/></linearGradient></defs>`
              S.forEach((_: any, i: any) => {
                const a: any = c.ph ? c.m : X[i] + (i ? 34 : 0),
                  b: any = c.ph ? c.W - c.m : X[i + 1] - (i < S.length - 1 ? 34 : 0)
                node(
                  "rect",
                  {
                    x: a,
                    y: Y[i] - 1.4,
                    width: b - a,
                    height: 2.8,
                    fill: `url(#${id})`,
                    class: i === now ? "is-on" : "",
                  },
                  svg,
                )
              })
              box = S.map((_: any, i: any) =>
                c.ph ? [c.m, c.W - 2 * c.m] : [X[i], X[i + 1] - X[i]],
              )
              put()
            },
          }
        },
        // plans: one long wave. the chosen plan is its body, and the more it costs the higher the wave stands
        plans(el: any, s: any) {
          const P = [...el.querySelectorAll(".site-plan")],
            row = el.querySelector(".site-row"),
            l: any = s.lamp(el, { len: 34, far: 26, amt: 0 }),
            svg = inkSvg(el, s),
            line = node("path", { class: "site-line" }, svg),
            fill = node("path", { fill: `url(#${s.id}-ink)` }, svg),
            inp: any = P.map((p) => p.querySelector("input")),
            tabs = el.querySelector(".light-wave-tabs")
          s.keep(el, row, ...P)
          // the same words once more in the color for the light, cut out with the shape of the wave: a word changes its color exactly at the edge
          const over = document.createElement("div")
          over.className = "site-over"
          over.setAttribute("aria-hidden", "true")
          for (const p of P) {
            const k = document.createElement("div")
            k.className = "site-plan"
            for (const n of p.children) if (n.tagName !== "INPUT") k.append(n.cloneNode(true))
            over.append(k)
          }
          row.append(s.add(over))
          const says = P.map((p) => p.querySelector(".site-cost")),
            twin = [...over.querySelectorAll(".site-cost")],
            was = says.map((n) => n.textContent)
          s.off.push(() => says.forEach((n, i) => write(n, was[i])))
          const price = P.map((p) => (p.dataset.price || "1").trim().split(/\s+/)),
            exact = P.map((p) => p.dataset.written && p.dataset.written.split("|")),
            most = M.max(...price.flat().map(Number)) || 1
          let year: any = 0,
            now: any = M.max(
              0,
              inp.findIndex((i: any) => i.checked),
            ),
            C: any = null,
            boxes: any = [],
            v: any = null,
            low = false
          l.keys = [row]
          l.wait = () => s.slide(l.U, "amt", 1, 600)
          // the cheapest is always high enough for its words
          const cost = (i: any) => +(price[i][year] ?? price[i][0]),
            wide = () => cl((C.W - 820) / 546),
            slim = () => cl((C.W - 320) / 70),
            tall = (i: any) =>
              C.ph
                ? low
                  ? 62 + (cost(i) / most) * 8
                  : mix(66, 74, slim()) + (cost(i) / most) * mix(14, 20, slim())
                : mix(112, 136, wide()) + (cost(i) / most) * mix(44, 74, wide()),
            said = (i: any, j: any) =>
              exact[i]
                ? (exact[i][j] ?? exact[i][0])
                : was[i].replace(/\d[\d.,\s]*\d|\d/, price[i][j] ?? price[i][0]),
            want = (i: any) => {
              const h: any = tall(i)
              return { a: boxes[i][0], b: boxes[i][1] - lean(h), h }
            }
          // price and name are as large as the two leaning edges allow, by the month and by the year. when it gets too narrow the small note goes, and on a phone with very long prices the wave lies lower, so it leans less
          const fit = (h: any) => {
            row.classList.remove("is-tight")
            row.style.removeProperty("--cost")
            row.style.removeProperty("--name")
            const box: any = P[0].offsetWidth,
              L_ = lean(h),
              names = P.map((p) => p.querySelector("strong")),
              notes = P.map((p) => p.querySelector("i")).filter(Boolean),
              widest = (list: any, n: any) =>
                M.max(1, ...list.map((t: any) => measure(fontOf(n), t).width)),
              size = (n: any) => parseFloat(getComputedStyle(n).fontSize),
              set = (k: any, px: any) => row.style.setProperty(k, M.floor(px * 10) / 10 + "px")
            const same = (t: any) => t.replace(/\d/g, "0"),
              g = document.createRange()
            g.selectNodeContents(says[0])
            const real =
                g.getBoundingClientRect().width /
                  measure(fontOf(says[0]), same(says[0].textContent)).width || 1,
              w =
                real *
                widest(
                  P.flatMap((_, i) => [0, 1].map((j) => same(said(i, j)))),
                  says[0],
                ),
              z = size(says[0]),
              nw = widest(
                names.map((n) => n.textContent),
                names[0],
              ),
              nz = size(names[0]),
              pad = C.ph ? 0 : parseFloat(getComputedStyle(P[0]).paddingInlineStart),
              note =
                C.ph || !notes.length
                  ? 0
                  : widest(
                      notes.map((n) => n.textContent),
                      notes[0],
                    ) + 8,
              free = C.ph ? box - 2 * L_ + 9 : box - pad - L_ - 10,
              nfree = C.ph ? box - 54 : box - pad - L_ + 16
            let x: any = z * M.min(1, (free - note) / w)
            if (note && x < z * 0.7) {
              row.classList.add("is-tight")
              x = z * M.min(1, free / w)
            }
            x = M.max(10, x)
            if (x < z) set("--cost", x)
            if (nw > nfree) set("--name", M.max(11, (nz * nfree) / nw))
            return x
          }
          const put = () => {
            const { a, b, h }: any = v,
              r: any = b + lean(h),
              L = M.max(0, M.min(h * 2, a - C.x0)),
              Z = M.max(0, M.min(h * 2, C.x1 - r)),
              d: any = wave(a, b, C.H, h, L, Z)
            fill.setAttribute("d", d)
            line.setAttribute(
              "d",
              `M${C.x0} ${C.H}L${f1(a)} ${C.H}M${f1(r - 4)} ${f1(C.H - h)}L${C.x1} ${f1(C.H - h)}`,
            )
            const o: any = s.rel(row, el),
              cut = wave(a - o.x, b - o.x, o.h, h, 0, 0, s.flip ? o.w : 0)
            over.style.clipPath = `path("${cut}")`
          }
          const shade = () => {
            const f: any = new Path2D(wave(v.a, v.b, 0, v.h, 0, 0))
            l.mask(
              60,
              (x: any) => {
                x.fill(f)
              },
              0.4,
            )
          }
          // the front edge goes first, the back edge follows. the light stays under the wave all the way
          const flow = (ms: any) => {
            const a: any = v,
              b: any = want(now),
              right = b.a >= a.a
            v = { ...a }
            s.move(row, ms, (t: any) => {
              const f = 1 - (1 - t) ** 4,
                k = 1 - (1 - t) ** 2.2
              v = {
                a: mix(a.a, b.a, right ? k : f),
                b: mix(a.b, b.b, right ? f : k),
                h: mix(a.h, b.h, 1 - (1 - t) ** 3),
              }
              put()
              shade()
              s.wall(el, C.H - v.h)
            })
          }
          const tell = () => {
              if (s.lists) s.lists(now, P[now].querySelector("strong").textContent)
            },
            pick = (i: any) => {
              if (i === now) return
              now = i
              only(P, i)
              flow(460)
              tell()
            }
          inp.forEach((n: any, i: any) =>
            s.on(n, "change", () => {
              if (n.checked) pick(i)
            }),
          )
          const bill = (j: any) => {
            if (j === year || j < 0) return
            year = j
            says.forEach((n, i) => {
              const w = said(i, year)
              write(n, w)
              write(twin[i], w)
            })
            flow(380)
          }
          if (tabs) s.keep(tabs)
          if (tabs) s.kin.push(L.wave.tabs(tabs, { onChange: (j: any) => bill(tabAt(tabs, j)) }))
          return {
            lamp: l,
            size(c: any) {
              C = c
              const top = () => M.max(...P.map((_, i) => tall(i)))
              low = false
              if (fit(top()) < 14 && c.ph) {
                low = true
                fit(top())
              }
              el.style.setProperty("--row", M.ceil(top()) + "px")
            },
            run(c: any) {
              C = c
              boxes = P.map((p) => {
                const r: any = s.rel(p, el)
                return [r.x, r.x + r.w]
              })
              return { l: c.H, r: c.H - tall(now), d: "" }
            },
            done(c: any) {
              v = want(now)
              put()
              l.place(0, c.H, c.W, 70)
              shade()
              only(P, now)
              tell()
            },
          }
        },
        // what each plan holds, and the one button for the chosen plan
        lists(el: any, s: any) {
          const U: any = [...el.querySelectorAll("ul")],
            b: any = el.querySelector(".site-go span"),
            old = b && b.textContent
          s.keep(...U)
          if (b) {
            s.keep(b)
            s.off.push(() => write(b, old))
          }
          const say = PARTS.say(el, s),
            words = (n: any) => b.dataset.say.replace("*", n)
          only(
            U,
            M.max(
              0,
              U.findIndex((u: any) => u.classList.contains("is-on")),
            ),
          )
          s.lists = (i: any, name: any) => {
            only(U, i)
            if (b && b.dataset.say && b.textContent !== words(name)) write(b, words(name))
          }
          return {
            ...say,
            size() {
              if (!b || !b.dataset.say) return
              const w = M.max(
                0,
                ...[...s.main.querySelectorAll(".site-plan strong")].map(
                  (n) => measure(fontOf(b), words(n.textContent)).width,
                ),
              )
              b.style.width = M.ceil(w) + "px"
              b.style.justifyContent = "center"
            },
          }
        },
        // what others say. the names are the line
        quotes(el: any, s: any) {
          const Q = [...el.querySelectorAll("blockquote")],
            tabs = el.querySelector(".light-wave-tabs")
          s.keep(...Q)
          only(Q, 0)
          if (!tabs) return { run: straight }
          s.keep(tabs)
          s.kin.push(L.wave.tabs(tabs, { onChange: (j: any) => only(Q, tabAt(tabs, j)) }))
          return {
            run: () => {
              const q: any = s.rel(tabs, el)
              return { l: q.y + q.h - 0.6, r: q.y + 0.7, xl: q.x + 2, xr: q.x + q.w, d: "" }
            },
          }
        }, // the line comes in low at the left end of the names and leaves high at their right end
        ask(el: any, s: any) {
          const f = el.querySelector(".light-fold")
          if (f) s.keep(f)
          if (f) s.kin.push(L.fold(f, { one: true }))
          return { run: straight }
        },
        // one field, one button, one line. the light grows under what you write, the button wakes when the address is complete
        join(el: any, s: any) {
          const form = el.querySelector("form"),
            b: any = el.querySelector(".site-go"),
            n = el.querySelector("input"),
            l: any = s.lamp(el, { len: 50, far: 40 }),
            shape = lit(b, s),
            old = n.placeholder
          s.keep(b)
          s.off.push(() => {
            n.placeholder = old
          })
          let C: any = null
          const good = () =>
            n.type === "email"
              ? /^\S+@\S+\.\S{2,}$/.test(n.value.trim())
              : n.value.trim() !== "" && n.checkValidity()
          const put = () => {
            if (!C) return
            const q: any = s.rel(b, el),
              a: any = s.rel(n, el),
              [g0, g1] = ends(q, C),
              d: any = new Path2D(shape(q.h, g0, g1)),
              w = n.value ? M.min(a.w, measure(fontOf(n), n.value).width) : 0,
              yes = good()
            b.classList.toggle("is-on", yes)
            l.mask(q.h * 1.3, (x: any, on: any) => {
              if (!on || yes) {
                x.save()
                x.translate(q.x, -q.h)
                x.fill(d)
                x.restore()
              }
              if (w) x.fillRect(a.x, -8, w, 8)
            })
            s.wake()
          }
          s.on(n, "input", put)
          s.on(form, "submit", (e: any) => {
            if (!good()) {
              e.preventDefault()
              e.stopImmediatePropagation()
              n.focus()
              return
            }
            setTimeout(() => {
              if (s.gone || !e.defaultPrevented || !form.dataset.thanks) return
              n.value = ""
              n.placeholder = form.dataset.thanks
              put()
              setTimeout(() => {
                if (!s.gone) n.placeholder = old
              }, 2600)
            })
          }) // a page that sends it by itself says preventDefault, like with every form
          return {
            lamp: l,
            run: (c: any) => step(s.rel(b, el), c),
            done(c: any) {
              C = c
              l.place(0, c.H, c.W, 110)
              put()
            },
          }
        },
        // the color of everything. the color bar is the last step of the line
        color(el: any, s: any) {
          const bar = el.querySelector(".light-wave-colors"),
            said = el.querySelector("[data-name]"),
            K: any = Object.keys(L.colors),
            SAY = Object.assign(
              {
                silver: "Silver",
                ice: "Electric blue",
                cobalt: "Blue",
                argon: "Violet",
                hydrogen: "Pink",
                neon: "Red",
                sodium: "Amber",
                barium: "Lime",
                mercury: "Mint",
              },
              s.opt.names,
            ),
            l: any = s.lamp(el, { hug: 1, wide: 1, amt: 0, run: 1e6, len: 10 }),
            place = (v: any) => (K.indexOf(v) < 0 ? K.length : K.indexOf(v))
          let at: any = place(s.color),
            sx = 0,
            hi = 0,
            lo = 0,
            r: any = 0
          l.wait = () => s.slide(l.U, "amt", 1, 800)
          l.keys = ["crest"]
          const crest = () => {
              const k = bar.offsetHeight / 44,
                w = bar.offsetWidth,
                wide = M.min(100, (w / k) * 0.26) * k
              return s.rel(bar, el).x + ((w - 14 * k - wide) / K.length) * at + wide / 2 + 7 * k
            },
            tell = (v: any) => {
              if (said)
                write(
                  said,
                  v === "silver" && s.white
                    ? SAY.graphite || "Black"
                    : SAY[v] || String(v).toUpperCase(),
                )
            }
          s.keep(bar)
          if (said) {
            const old = said.textContent
            s.off.push(() => write(said, old))
          }
          const hand = L.wave.colors(bar, {
            color: s.color,
            value: s.color,
            onChange: (v: any) => {
              s.paint(v)
              if (s.opt.onColor) s.opt.onColor(v)
            },
          })
          s.kin.push({ set() {}, destroy: () => hand.destroy() })
          s.bar = (v: any) => {
            if (place(v) !== at) {
              at = place(v)
              const a: any = sx,
                b: any = crest()
              s.move("crest", 340, (t: any) => {
                sx = mix(a, b, 1 - (1 - t) ** 3)
                if (l.U.step) l.U.step[0] = sx
              })
            }
            hand.set({ value: v, color: v })
            tell(v)
          }
          return {
            lamp: l,
            tone: () => tell(s.color),
            run(c: any) {
              const k = bar.offsetHeight / 44,
                q: any = s.rel(bar, el),
                a: any = q.x + 2,
                b: any = a + bar.offsetWidth - 4
              hi = c.H - bar.offsetHeight + 9 * k - 1
              lo = c.H - 1
              r = M.min(c.R, c.W - c.w - b)
              return { l: lo, r: hi, xr: b, d: `M${c.x0} ${lo}L${a} ${lo}` }
            },
            done(c: any) {
              sx = crest()
              Object.assign(l.U, {
                ends: [
                  c.w,
                  c.side ? (c.next ? 2 : 0) : c.prev ? 1 : 0,
                  c.W - c.w,
                  c.side ? 1 : c.next ? 2 : 0,
                ],
                rad: r,
                step: [sx, lo - hi, r - 1, ((c.ph ? 17 : 26) * bar.offsetHeight) / 44],
              })
              l.place(0, hi - r, c.W, r + bar.offsetHeight + (c.ph ? 150 : 160))
            },
          }
        },
      }

    /* ---------- the page ---------- */
    L.site = (main: any, opt: any = {}) => {
      const s: any = stage(main, opt),
        wait = main.hasAttribute("data-wait")
      s.keep(main)
      main.classList.add("site")
      s.color = opt.color || "ice"
      let S: any = [],
        made = false,
        w0 = 0,
        h0 = "",
        tm: any = 0,
        look: any = ""
      // black or white page, and from which side it is read
      const ground = () => {
        const g = core.ground(main),
          flip = getComputedStyle(main).direction === "rtl",
          now: any = g.map((v: any) => v.toFixed(3)).join() + flip
        if (now === look) return false
        look = now
        s.ground = g
        s.white = core.bright(g)
        s.flip = flip
        main.dataset.ground = s.white ? "white" : "black"
        main.toggleAttribute("data-flip", flip)
        const q: any = core.suit("silver", g)
        s.silver = { deep: q.deep, hot: q.hot }
        return true
      }
      const dress = (now: any) => {
        const v = s.color,
          c = core.suit(v, s.ground),
          dark = c.ink === "#fff",
          near = s.white && !dark ? mx(c.fill, c.hot, 0.22) : c.hot,
          to = { deep: c.deep, hot: near },
          a: any = s.ink
        let read = c.hot
        if (s.white) {
          read = c.deep
          for (let t = 0; lum(read) > 0.17 && t < 60; t++) read = read.map((x: any) => x * 0.97)
        } else for (let t = 0; lum(read) < 0.22 && t < 60; t++) read = mx(read, [1, 1, 1], 0.04)
        if (!a || now) s.ink = to
        else
          s.move("ink", 360, (t: any) => {
            const e = ease(t)
            s.ink = { deep: mx(a.deep, to.deep, e), hot: mx(a.hot, to.hot, e) }
          })
        const st = main.style
        st.setProperty("--ink", css(c.fill))
        st.setProperty("--ink-hot", css(s.white && !dark ? mx(c.fill, c.hot, 0.5) : c.hot))
        st.setProperty("--ink-line", css(s.white || dark ? c.rim || c.fill : c.fill))
        st.setProperty("--ink-read", css(read))
        st.setProperty("--ink-word", dark ? "#fff" : "#04121d")
      }
      s.paint = (v: any) => {
        s.color = v
        dress(false)
        s.kin.forEach((k: any) => k.set({ color: v }))
        if (s.bar) s.bar(v)
      }
      const lay = (s.lay = () => {
        if (s.gone || !made) return
        const W = main.clientWidth
        if (!W) return
        const V = innerHeight,
          ph = W <= 820,
          m = ph ? 22 : cl(W * 0.0667, 48, 150),
          w = m / 2,
          R = ph ? 12 : 18
        main.style.setProperty("--m", m + "px")
        main.style.setProperty("--in", w + (ph ? 22 : cl(W * 0.036, 40, 70)) + 32 - m + "px")
        s.wall = () => {}
        const C: any = { W, V, ph, m, w, R, x0: w + R, x1: W - w - R }
        S.forEach((q: any, i: any) => {
          q.c = {
            ...C,
            H: 0,
            side: i % 2 === 1,
            before: S[i - 1],
            after: S[i + 1],
            prev: S[i - 1] && S[i - 1].el,
            next: S[i + 1] && S[i + 1].el,
          }
          if (q.part.size) q.part.size(q.c)
        })
        for (const q of S) q.c.H = q.el.offsetHeight
        const trace = (q: any, i: any, r: any, prev: any) => {
          const c = q.c,
            side = c.side,
            l0 = r.xl ?? c.x0,
            r0 = r.xr ?? c.x1
          let d: any = r.d
          if (prev) {
            const top = (side ? prev.r : prev.l) - prev.H,
              end = side ? r.r : r.l,
              from = side ? (prev.xr ?? c.x1) : (prev.xl ?? c.x0),
              to = side ? r0 : l0,
              X: any = side ? W - w : w,
              z = side ? -1 : 1,
              half = (end - top) / 2,
              k1 = M.min(R, M.abs(X - from), half),
              k2 = M.min(R, M.abs(X - to), half),
              f = side ? 1 : 0
            d += `M${f1(from)} ${f1(top)}L${f1(X + z * k1)} ${f1(top)}A${f1(k1)} ${f1(k1)} 0 0 ${f} ${X} ${f1(top + k1)}L${X} ${f1(end - k2)}A${f1(k2)} ${f1(k2)} 0 0 ${f} ${f1(X + z * k2)} ${f1(end)}L${f1(to)} ${f1(end)}`
          } else if (q.kind !== "word") d += `M-4 ${f1(r.l)}L${f1(l0)} ${f1(r.l)}` // the first and the last run go on to the end of the page
          if (i === S.length - 1)
            d += side
              ? `M${f1(l0)} ${f1(r.l)}L-4 ${f1(r.l)}`
              : `M${f1(r0)} ${f1(r.r)}L${W + 4} ${f1(r.r)}`
          q.path.setAttribute("d", d)
        }
        const runs = S.map((q: any) => q.part.run(q.c))
        const past = (i: any) => (i ? { ...runs[i - 1], H: S[i - 1].c.H } : null),
          draw = (i: any) => {
            if (S[i]) trace(S[i], i, runs[i], past(i))
          }
        S.forEach((_: any, i: any) => draw(i))
        // the high end of a section moves: the line beside it follows, the one that comes in on that side or the one that leaves there
        s.wall = (el: any, y: any) => {
          const i = S.findIndex((q: any) => q.el === el)
          runs[i].r = y
          if (S[i].c.side || !S[i + 1]) draw(i)
          else draw(i + 1)
        }
        S.forEach((q: any) => {
          if (q.part.done) q.part.done(q.c)
        })
        w0 = W
        h0 = S.map((q: any) => q.el.offsetHeight).join()
        s.wake()
      })
      const build = () => {
        ground()
        dress(true)
        const grad = node("svg", { width: 0, height: 0, "aria-hidden": "true" })
        grad.style.position = "absolute"
        grad.innerHTML = `<defs><linearGradient id="${s.id}-silver" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="s0"/><stop offset=".6" class="s1"/><stop offset="1" class="s2"/></linearGradient><linearGradient id="${s.id}-ink" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="i1"/><stop offset="1" class="i2"/></linearGradient></defs>`
        main.append(s.add(grad))
        S = [...main.querySelectorAll(':scope>[class*="site-"]')]
          .map((el) => ({
            el,
            kind: [...el.classList].map((k) => k.replace("site-", "")).find((k) => k in PARTS),
          }))
          .filter((q) => q.kind)
        for (const q of S) {
          const svg = node("svg", { "aria-hidden": "true" })
          svg.classList.add("site-path")
          q.path = node("path", { class: "site-line" }, svg)
          q.el.prepend(s.add(svg))
          q.part = PARTS[q.kind](q.el, s)
        }
        const top = main.querySelector(":scope>.site-top"),
          more = top && top.querySelector("button")
        if (more && L.menu) s.keep(more)
        if (more && L.menu)
          s.kin.push(
            L.menu(more, {
              items: [...top.querySelectorAll("a")].map((a) => ({
                label: a.textContent,
                do: () => a.click(),
              })),
            }),
          )
        s.kin.forEach((k: any) => k.set({ color: s.color }))
        if (s.bar) s.bar(s.color)
        S.forEach((q: any) => {
          if (q.part.tone) q.part.tone()
        })
        made = true
        pages.add(s)
        s.off.push(() => pages.delete(s))
        lay()
        // the page changes its size, its words, its fonts, its color or its direction
        const again = () => {
            tm = 0
            if (
              !s.gone &&
              (main.clientWidth !== w0 || S.map((q: any) => q.el.offsetHeight).join() !== h0)
            )
              lay()
          },
          ro = new ResizeObserver(() => {
            if (!tm) tm = requestAnimationFrame(again)
          })
        ro.observe(main)
        for (const q of S) ro.observe(q.el)
        s.off.push(() => {
          ro.disconnect()
          cancelAnimationFrame(tm)
        })
        if (document.fonts) s.on(document.fonts, "loadingdone", lay)
        core.watch(main)
        s.off.push(
          core.turned(() => {
            if (!s.gone && ground()) {
              dress(true)
              S.forEach((q: any) => {
                if (q.part.tone) q.part.tone()
              })
              lay()
            }
          }),
        )
        main.removeAttribute("data-wait")
      }
      // the letters come first, everything is measured with them. somebody with a slow line sees the page after a second and a half all the same
      const fonts = () => {
        if (!document.fonts || !document.fonts.load) return Promise.resolve()
        const F = new Map()
        for (const n of main.querySelectorAll(
          "h1,h2,b,strong,p,a,button,label,code,blockquote,li",
        )) {
          const f = fontOf(n)
          if (F.size < 24 || F.has(f)) F.set(f, (F.get(f) || "") + n.textContent.slice(0, 80))
        }
        return Promise.race([
          Promise.all(
            [...F].map(([f, t]) => document.fonts.load(f, t.slice(0, 400)).catch(() => {})),
          ),
          new Promise((r) => setTimeout(r, 1500)),
        ])
      }
      const ready = fonts().then(() => {
        if (!s.gone) build()
      })
      return {
        ready,
        lay,
        set(n: any) {
          if (n.color !== undefined && n.color !== s.color) {
            if (made) s.paint(n.color)
            else s.color = n.color
          }
          return this
        },
        get color() {
          return s.color
        },
        get lamps() {
          return s.lamps
        },
        destroy() {
          if (s.gone) return
          s.stop()
          if (wait) main.removeAttribute("data-wait")
          for (const k of ["data-ground", "data-flip"]) main.removeAttribute(k)
        },
      }
    }
    L.site.parts = PARTS
  }
  return root.Light.site
}
