// Nordinary, MIT licence, (c) 2026 Hamza Atabrour
// A list of light. No dependencies. It draws only while something moves.

import { lightCore, type LightColor } from "@/registry/light/lib/light-engine"

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions */
export type LightListItem = {
  label: string
  /** The number of this row. It counts up when the row opens. */
  value?: number
  /** Shown instead of the number. */
  text?: string
  /** Shown beside the name when the row is open. */
  note?: string
  /** More numbers, for example one for each month. They become the light on both sides of the open row. */
  series?: number[]
}
export type LightListOptions = {
  items?: LightListItem[]
  active?: number
  color?: LightColor
  format?: (value: number) => string
  points?: string[] | null
  ticks?: string[] | null
  loop?: boolean | null
  wheel?: boolean
  dot?: number | null
  onChange?: ((index: number) => void) | null
}
export type LightListHandle = {
  set: (options: LightListOptions) => LightListHandle
  go: (index: number) => LightListHandle
  destroy: () => void
}

let make: any = null
/** Builds the list. Call it in the browser, after the element is on the page. */
export function createLightList(element: HTMLElement, options: LightListOptions): LightListHandle {
  make ??= start()
  return make(element, options)
}

function start() {
  const root: any = { Light: lightCore() }
  {
    const COL = 116,
      F = 14,
      DIP = 2,
      CW = 520,
      CH = 44
    const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;` // phones read pictures roughly unless told not to, and the glow would show steps
    const DOTS = `uniform vec3 hot[2],deep[2],fill[2],rim[2];uniform float dpr,dotpx,wh;uniform vec3 g; // wh = 1 on a white page (a color there is never stronger than its own cover: Firefox shows the overflow as green specks): there the light is color laid over the page, on black it is added to the dark
float rnd(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 ramp(float l,float w){float k=smoothstep(0.,1.1,l);vec3 a=hot[0]*mix(deep[0],vec3(1),k*k)*k,b=hot[1]*mix(deep[1],vec3(1),k*k)*k;return mix(a,b,w);}
float dot_(float p,float c,vec2 q,float am){float m=smoothstep(.1,.95,c),s=mix(.215,.46,sqrt(m));return mix(p,c*exp(-dot(q,q)/(2.*s*s))/(6.2832*s*s),am*mix(1.,.3,m));}
const mat2 M=mat2(.70710678,-.70710678,.70710678,.70710678);`
    const STRIP =
      HEAD +
      `layout(location=0)in vec4 c;layout(location=1)in vec4 m;layout(location=2)in vec4 k;layout(location=3)in vec2 r;uniform vec2 size;uniform float mode,lean;
out vec4 a;out vec4 e;out vec4 z;void main(){float H=mode<.5?m.y+k.y*4.:mode<1.5?m.y+1.5:22.*k.w;vec2 p=c.xy+(mode>1.5?vec2(c.z*lean,c.w):c.zw)*m.x*H;a=vec4(m.x*H,m.y,m.z,m.w);e=vec4(k.x,k.y,k.z,m.x);z=vec4(p,r);gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);}`
    const GLOW =
      HEAD +
      `in vec4 a;in vec4 e;in vec4 z;out vec4 o;void main(){float D=abs(a.x)-a.y,t=clamp(1.+D/max(a.y,1.),0.,1.),l=a.z*(D<0.?1.16*exp(-.6*t*t*t):.637*exp(-D/e.y)),p=l*l;o=vec4(p,p*e.x,0.,1.);}`
    const FULL =
      HEAD +
      `layout(location=0)in vec4 c;out vec2 v;void main(){v=c.xy*.5+.5;gl_Position=vec4(c.xy,0.,1.);}`
    const PRINT =
      HEAD +
      DOTS +
      `in vec2 v;out vec4 o;uniform sampler2D map;uniform vec2 px;
void main(){vec2 f=vec2(v.x,1.-v.y)*px,A=texture(map,v).xy;if(A.x<1e-5){o=vec4(0.);return;}float cell=floor(dotpx*dpr+.5);vec2 rf=M*(f-.5),id=floor(rf/cell),d=(rf-(id+.5)*cell)/cell,c=((id+.5)*cell)*M+.5;
 float a=sqrt(A.x),b=sqrt(texture(map,vec2(c.x,px.y-c.y)/px).x),l=dot_(a,clamp(b,a*.5,a*1.8+.01),d,.94);l+=(rnd(floor(f)+.5)+rnd(floor(f)+91.5)-1.)*.03*a;float al=clamp(smoothstep(0.,1.1,l)*40.-.02,0.,1.);vec3 r=ramp(l,A.y/A.x);if(wh>.5){float k=smoothstep(0.,1.1,l);o=vec4(min(r,vec3(k)),k);return;}o=vec4(max(g+r*(1.-g)-g*(1.-al),0.)*step(.002,al),al);}`
    const SOLID =
      HEAD +
      DOTS +
      `in vec4 a;in vec4 e;in vec4 z;out vec4 o;uniform vec2 px,mid;
void main(){float D=abs(a.x)-a.y,w=.75*max(fwidth(D),.2),cov=(1.-smoothstep(-w,w,D))*a.w*min(a.y*2.,1.);if(cov<.003)discard;vec2 f=vec2(gl_FragCoord.x,px.y-gl_FragCoord.y);float cell=floor(dotpx*dpr+.5);vec2 rf=M*(f-.5),d=fract(rf/cell)-.5;
 float lit=smoothstep(.72,.98,a.z),l=dot_(a.z,a.z,d,.9*(1.-lit)),along=smoothstep(mid.x,mid.y,abs(z.x-px.x/dpr*.5));vec3 C=ramp(l,e.x),so=mix(mix(fill[0],hot[0],along),mix(fill[1],hot[1],along),e.x)+(rnd(floor(f)+7.5)+rnd(floor(f)+33.5)-1.)*.012;
 float thin=(.8*lit+.5*(1.-lit)*a.z)*(1.-smoothstep(0.,1.3,abs(D+.8)))*step(2.,a.y),A=smoothstep(.22,.5,a.z);
 if(wh>.5){float k=smoothstep(0.,1.1,l),al=max(k,A);C+=g*(al-k);C=mix(mix(C,so,lit),mix(rim[0],rim[1],e.x),thin);al=mix(mix(al,1.,lit),1.,thin);o=vec4(min(C,vec3(al)),al)*cov;return;}
 C=mix(C,so,lit);C=mix(C,vec3(1),thin);o=vec4(C*cov,cov*A);}`
    const WORDS =
      HEAD +
      `in vec4 a;in vec4 e;in vec4 z;out vec4 o;uniform sampler2D map;uniform float n;uniform vec3 pen;void main(){float u=e.z/520.+.5;if(u<0.||u>1.||z.w<.01)discard;float k=texture(map,vec2(u,(z.z+.5+e.w*.5)/n)).r*z.w;o=vec4(pen*k,k);}`

    root.Light.ribbons = (
      box: any,
      {
        w,
        h,
        rows,
        words = [],
        slots = words.length,
        breathe = [0, h],
        mid = [30, 330],
        sharp = 3,
        lean = 1,
        dot = 3.2,
        ground = [0.0196, 0.0196, 0.0196],
        unit = 1,
        sheet: sk = 2,
        plain = false,
        lost = null,
      }: any,
    ) => {
      const cv = document.createElement("canvas"),
        up = document.createElement("canvas")
      for (const c of [up, cv]) {
        c.className = "light-band"
        c.setAttribute("aria-hidden", "true")
        c.style.cssText = "position:absolute;left:0;pointer-events:none;max-width:none"
        box.prepend(c)
      }
      up.style.opacity = "0"
      const core = root.Light,
        white = () => core.core.bright(ground),
        silver = core.colors.silver,
        still = core.calm,
        V = new Float32Array(rows * (COL + 1) * 2 * F),
        row = (COL + 1) * 2 * F
      let q = 1,
        dpr = 0,
        asked = sk,
        A = core.colors.ice,
        B = silver,
        top = 1
      const gl: any = plain
          ? null
          : cv.getContext("webgl2", {
              failIfMajorPerformanceCaveat: true,
              alpha: true,
              premultipliedAlpha: true,
              antialias: false,
              depth: false,
              stencil: false,
              powerPreference: "low-power",
            }),
        who = gl && gl.getExtension("WEBGL_debug_renderer_info"),
        slow =
          who &&
          /swiftshader|llvmpipe|softpipe|basic render|software/i.test(
            String(gl.getParameter(who.UNMASKED_RENDERER_WEBGL)),
          ), // the processor imitating a graphics chip: the plain version is far lighter
        G: any =
          gl &&
          !slow &&
          (gl.getExtension("EXT_color_buffer_float") ||
            gl.getExtension("EXT_color_buffer_half_float"))
            ? print3(gl)
            : plain2()
      function print3(gl: any) {
        const sh = (k: any, s: any) => {
            const o = gl.createShader(k)
            gl.shaderSource(o, s)
            gl.compileShader(o)
            return o
          },
          pure = (c: any) => {
            const m = Math.max(...c)
            return c.map((v: any) => v / m)
          }
        const prog = (vs: any, fs: any) => {
          const P = gl.createProgram(),
            at = new Map()
          gl.attachShader(P, sh(gl.VERTEX_SHADER, vs))
          gl.attachShader(P, sh(gl.FRAGMENT_SHADER, fs))
          gl.linkProgram(P)
          return {
            P,
            u: (n: any, ...v: any) => {
              if (!at.has(n)) at.set(n, gl.getUniformLocation(P, n))
              const l = at.get(n)
              if (l) gl["uniform" + v.length + "f"](l, ...v)
            },
          }
        }
        const glow = prog(STRIP, GLOW),
          print = prog(FULL, PRINT),
          solid = prog(STRIP, SOLID),
          word = prog(STRIP, WORDS),
          all = [glow, print, solid, word]
        for (const p of all)
          if (!gl.getProgramParameter(p.P, gl.LINK_STATUS) && !gl.isContextLost())
            throw Error("Light: " + gl.getProgramInfoLog(p.P))
        const each = (f: any) => {
            for (const p of all) {
              gl.useProgram(p.P)
              f(p)
            }
          },
          three = (p: any, n: any, c: any) => p.u(n, c[0], c[1], c[2])
        // bands: every step across is two corners, one buffer for all of them
        const I = new Uint16Array(rows * COL * 6)
        for (let i = 0, n = 0; i < rows; i++)
          for (let j = 0; j < COL; j++) {
            const a = (i * (COL + 1) + j) * 2
            I.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], n)
            n += 6
          }
        const strips = gl.createVertexArray(),
          vb = gl.createBuffer()
        gl.bindVertexArray(strips)
        gl.bindBuffer(gl.ARRAY_BUFFER, vb)
        gl.bufferData(gl.ARRAY_BUFFER, V.byteLength, gl.DYNAMIC_DRAW)
        ;[4, 4, 4, 2].reduce((o, n, i) => {
          gl.enableVertexAttribArray(i)
          gl.vertexAttribPointer(i, n, gl.FLOAT, false, F * 4, o * 4)
          return o + n
        }, 0)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW)
        const whole = gl.createVertexArray()
        gl.bindVertexArray(whole)
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]),
          gl.STATIC_DRAW,
        )
        gl.enableVertexAttribArray(0)
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
        const tex = (min: any) => {
          const t = gl.createTexture()
          gl.bindTexture(gl.TEXTURE_2D, t)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
            gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
          return t
        }
        const map = tex(gl.LINEAR),
          fb = gl.createFramebuffer(),
          sheet = tex(gl.LINEAR_MIPMAP_LINEAR),
          an = gl.getExtension("EXT_texture_filter_anisotropic")
        if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8)
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
        let mw = 1,
          mh = 1,
          stale = false,
          pen: any = null
        const paper = document.createElement("canvas")
        const blank = () => {
          sk = Math.min(
            sk,
            Math.floor((gl.getParameter(gl.MAX_TEXTURE_SIZE) / (CH * Math.max(1, slots))) * 2) / 2,
          )
          paper.width = CW * sk
          paper.height = CH * sk
          pen = paper.getContext("2d", { alpha: false, willReadFrequently: true })
          gl.bindTexture(gl.TEXTURE_2D, sheet)
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.R8,
            CW * sk,
            CH * sk * Math.max(1, slots),
            0,
            gl.RED,
            gl.UNSIGNED_BYTE,
            null,
          )
          stale = true
        }
        blank()
        return {
          size() {
            mw = Math.ceil(w / DIP)
            mh = Math.ceil(h / DIP)
            gl.bindTexture(gl.TEXTURE_2D, map)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, mw, mh, 0, gl.RGBA, gl.HALF_FLOAT, null)
            gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0)
            each((p: any) => {
              p.u("size", w, h)
              p.u("mid", mid[0], mid[1])
              p.u("dotpx", dot)
              p.u("n", Math.max(1, slots))
              p.u("lean", lean)
              three(p, "g", ground)
              three(p, "pen", white() ? [0.047, 0.055, 0.07] : [0.96, 0.96, 0.96])
              p.u("wh", white() ? 1 : 0)
              p.u("mode", p === word ? 2 : p === solid ? 1 : 0)
            })
          },
          fit() {
            each((p: any) => {
              p.u("dpr", dpr)
              p.u("px", cv.width, cv.height)
            })
          },
          ink() {
            each((p: any) => {
              for (const [i, c] of [A, B].entries()) {
                three(p, `hot[${i}]`, c.hot)
                three(p, `deep[${i}]`, pure(c.deep))
                three(p, `fill[${i}]`, c.fill)
                three(p, `rim[${i}]`, c.rim || [1, 1, 1])
              }
            })
          },
          blank,
          word(i: any, f: any) {
            pen.setTransform(1, 0, 0, 1, 0, 0)
            pen.fillStyle = "#000"
            pen.fillRect(0, 0, paper.width, paper.height)
            pen.setTransform(sk, 0, 0, sk, (CW / 2) * sk, (CH / 2) * sk)
            f(pen)
            gl.bindTexture(gl.TEXTURE_2D, sheet)
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, CH * sk * i, gl.RED, gl.UNSIGNED_BYTE, paper)
            stale = true
          },
          draw() {
            gl.bindBuffer(gl.ARRAY_BUFFER, vb)
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, V)
            if (stale) {
              gl.bindTexture(gl.TEXTURE_2D, sheet)
              gl.generateMipmap(gl.TEXTURE_2D)
              stale = false
            }
            gl.enable(gl.BLEND)
            gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
            gl.viewport(0, 0, mw, mh)
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)
            gl.blendFunc(gl.ONE, gl.ONE)
            gl.useProgram(glow.P)
            gl.bindVertexArray(strips)
            gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0)
            gl.bindFramebuffer(gl.FRAMEBUFFER, null)
            gl.viewport(0, 0, cv.width, cv.height)
            gl.disable(gl.BLEND)
            gl.useProgram(print.P)
            gl.bindTexture(gl.TEXTURE_2D, map)
            gl.bindVertexArray(whole)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
            gl.enable(gl.BLEND)
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
            gl.bindVertexArray(strips)
            gl.useProgram(solid.P)
            gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0)
            if (slots) {
              gl.useProgram(word.P)
              gl.bindTexture(gl.TEXTURE_2D, sheet)
              gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0)
            }
          },
          end() {
            const x = gl.getExtension("WEBGL_lose_context")
            if (x) x.loseContext()
          },
        }
      }
      // no WebGL2: the same shapes, plain, so nothing is ever missing
      function plain2() {
        let c2 = cv
        if (gl) {
          c2 = document.createElement("canvas")
          c2.style.cssText = cv.style.cssText
          c2.setAttribute("aria-hidden", "true")
          cv.replaceWith(c2)
        }
        const x = core.core.flat2d(c2),
          print: any = [],
          css = core.css,
          n = () => {}
        return {
          flat: true,
          cv: c2,
          size: n,
          fit: n,
          ink: n,
          blank: n,
          word(i: any, f: any) {
            print[i] = f
          },
          end: n,
          draw() {
            x.setTransform(dpr, 0, 0, dpr, 0, 0)
            x.clearRect(0, 0, w, h)
            for (let i = 0; i < rows; i++) {
              const a = i * row,
                S = 2 * F,
                m = a + (COL >> 1) * S,
                k = V[m + 6],
                X = V[m],
                r = V[a + COL * S]
              if (k < 0.01) continue
              x.beginPath()
              for (let j = 0; j <= COL; j += 2) {
                const o = a + j * S
                x.lineTo(V[o] - V[o + 2] * V[o + 5], V[o + 1] - V[o + 3] * V[o + 5])
              }
              for (let j = COL; j >= 0; j -= 2) {
                const o = a + j * S
                x.lineTo(V[o] + V[o + 2] * V[o + 5], V[o + 1] + V[o + 3] * V[o + 5])
              }
              const c = V[m + 8] < 0.5 ? A : B
              if (k > 0.72) {
                const g = x.createLinearGradient(2 * X - r, 0, r, 0)
                g.addColorStop(0, css(c.hot))
                g.addColorStop(0.5, css(c.fill))
                g.addColorStop(1, css(c.hot))
                x.fillStyle = g
                x.globalAlpha = 1
              } else {
                x.fillStyle = css(c.fill)
                x.globalAlpha = Math.min(1, k * 0.85)
              }
              x.fill()
              const f: any = print[V[m + 12]],
                ink = V[m + 13]
              if (f && ink > 0.01) {
                x.save()
                x.translate(X, V[m + 1])
                x.scale(unit, V[m + 11])
                x.globalAlpha = ink
                f(x)
                x.restore()
              }
            }
            x.globalAlpha = 1
          },
        }
      }
      const view = G.cv || cv,
        fit = (d: any) => {
          if (d === dpr) return
          dpr = d
          view.width = Math.round(w * d)
          view.height = Math.round(h * d)
          G.fit()
        }
      let prev = 0,
        rested = false,
        seen = true,
        sum = 0,
        count = 0,
        before = 0,
        qWas = 1,
        kept = false,
        lowered = 0
      const see = new IntersectionObserver((e) => {
        seen = e[e.length - 1].isIntersecting
        if (rested) seen ? core.beat.on(up) : core.beat.off(up)
      })
      see.observe(view)
      // a slow machine moves a softer picture, never fewer of them. if softer does not help (a phone that saves battery shows 30 a second anyway) it stays sharp
      const pace = (dt: any) => {
        if (kept || dt <= 0 || dt > 200) return
        sum += dt
        if (++count < 12) return
        const a = sum / count
        sum = count = 0
        if (before) {
          if (a > before * 0.85) {
            q = qWas
            kept = true
          }
          before = 0
        } else if (a > 24 && q > 0.5) {
          before = a
          qWas = q
          q = Math.max(0.5, q - 0.25)
          lowered = performance.now()
        }
      }
      const wake = () => {
        if (rested) {
          rested = false
          core.beat.off(up)
        }
      }
      const R = {
        COL,
        cv: view,
        up,
        flat: !!G.flat,
        frames: 0,
        printed: 0,
        get sharpness() {
          return dpr
        },
        size(
          W: any,
          H: any,
          {
            breathe: b = breathe,
            mid: m = mid,
            unit: u = unit,
            dot: d = dot,
            ground: g = ground,
            sheet = sk,
          } = {},
        ) {
          w = W
          h = H
          breathe = b
          mid = m
          unit = u
          dot = d
          ground = g
          top = Math.min(devicePixelRatio || 1, sharp)
          dpr = 0
          wake()
          view.style.top = "0"
          view.style.width = w + "px"
          view.style.height = h + "px"
          up.style.width = w + "px"
          up.style.top = breathe[0] + "px"
          up.style.height = breathe[1] - breathe[0] + "px"
          if (sheet !== asked) {
            asked = sk = sheet
            G.blank()
          }
          G.size()
          fit(top * q)
        },
        ink(a: any, b = silver) {
          A = a
          B = b
          G.ink()
        },
        word(i: any, f: any) {
          R.printed++
          G.word(i, f)
        },
        band(
          i: any,
          j: any,
          x: any,
          y: any,
          half: any,
          light: any,
          solid_: any,
          silver: any,
          reach: any,
          paper: any,
          squash: any,
          sx = 0,
          sy = 0,
        ) {
          const a = i * row + j * 2 * F
          for (let s = 0; s < 2; s++) {
            const o = a + s * F
            V[o] = x
            V[o + 1] = y
            V[o + 2] = sx
            V[o + 3] = sy
            V[o + 4] = s ? 1 : -1
            V[o + 5] = half
            V[o + 6] = light
            V[o + 7] = solid_
            V[o + 8] = silver
            V[o + 9] = reach
            V[o + 10] = paper
            V[o + 11] = squash
          }
        },
        done(i: any, word_: any, ink?: any) {
          const a = i * row,
            S = 2 * F
          for (let j = 0; j <= COL; j++) {
            const o = a + j * S,
              l = a + Math.max(0, j - 1) * S,
              r = a + Math.min(COL, j + 1) * S
            let nx = V[o + 2],
              ny = V[o + 3]
            if (!ny) {
              const dx = V[r] - V[l],
                dy = V[r + 1] - V[l + 1],
                n = Math.sqrt(dx * dx + dy * dy) || 1
              nx = -dy / n
              ny = dx / n
            }
            for (let s = 0; s < 2; s++) {
              const p = o + s * F
              V[p + 2] = nx
              V[p + 3] = ny
              V[p + 12] = word_
              V[p + 13] = ink
            }
          }
        },
        live(paint: any, b: any, now: any) {
          wake()
          pace(now - prev)
          prev = now
          fit(top * q)
          paint(b)
          G.draw()
          R.frames++
        },
        rest(paint: any) {
          prev = sum = count = before = 0
          if (!kept && q < 1 && performance.now() - lowered > 20000) q = Math.min(1, q + 0.25)
          fit(top)
          if (still || G.flat || box.closest('[data-light-motion="off"]')) {
            wake()
            up.style.opacity = "0"
            paint(0.6)
            G.draw()
            R.frames++
            return
          }
          const Y = Math.max(0, Math.round(breathe[0] * dpr)),
            H = Math.round((breathe[1] - breathe[0]) * dpr)
          if (up.width !== view.width || up.height !== H) {
            up.width = view.width
            up.height = H
          }
          const x = core.core.flat2d(up)
          paint(1)
          G.draw()
          x.globalCompositeOperation = "copy"
          x.drawImage(view, 0, Y, view.width, H, 0, 0, view.width, H)
          paint(0)
          G.draw()
          R.frames += 2
          rested = true
          if (seen) core.beat.on(up)
        },
        destroy() {
          lost = null
          see.disconnect()
          wake()
          up.remove()
          view.remove()
          G.end()
        },
      }
      if (gl)
        cv.addEventListener("webglcontextlost", (e) => {
          e.preventDefault()
          if (lost) lost()
        })
      R.size(w, h)
      R.ink(A, B)
      words.forEach((f: any, i: any) => R.word(i, f))
      return R
    }
  }
  {
    const ROWS = 17,
      HALF = 8,
      SLOTS = 24,
      STEPS = 58,
      LUT = 64,
      HB = 25,
      OPEN = 78
    const { abs, exp, sqrt, min, max, round } = Math,
      clamp = (x: any, a: any, b: any) => min(b, max(a, x)),
      mix = (a: any, b: any, t: any) => a + (b - a) * t,
      ss = (a: any, b: any, x: any) => {
        x = clamp((x - a) / (b - a), 0, 1)
        return x * x * (3 - 2 * x)
      }
    const spring = (v: any, k: any, d: any) => {
      const s = {
        v,
        to: v,
        s: 0,
        k,
        d,
        step(t: any) {
          s.s += ((s.to - s.v) * s.k - s.s * s.d) * t
          s.v += s.s * t
        },
        moving: () => abs(s.to - s.v) > 4e-4 || abs(s.s) > 4e-3,
        end() {
          s.v = s.to
          s.s = 0
        },
      }
      return s
    }
    let count = 0

    root.Light.list = (el: any, opt: any) => {
      const Light = root.Light,
        core = Light.core,
        now = core.now,
        o = Object.assign(
          {
            items: [],
            active: 0,
            color: "ice",
            format: (n: any) => round(n).toLocaleString(),
            points: null,
            ticks: null,
            loop: null,
            wheel: true,
            dot: null,
            onChange: null,
            onPick: null,
          },
          opt,
        )
      const node = (cls: any) => {
        const n = document.createElement("div")
        n.className = cls
        el.append(n)
        return n
      }
      el.classList.add("light-list")
      const had = { role: el.getAttribute("role"), tab: el.getAttribute("tabindex") }
      if (!had.role) el.setAttribute("role", "listbox")
      if (had.tab === null) el.tabIndex = 0
      const own = !el.querySelector("[role=option]"),
        names = own ? node("light-list-names") : null,
        say = node("light-list-names"),
        hand = node("light-list-hand"),
        big = node("light-list-open"),
        ticks = node("light-list-ticks"),
        head = document.createElement("span"),
        num = document.createElement("b")
      say.setAttribute("aria-live", "polite")
      for (const n of [big, ticks, hand]) n.setAttribute("aria-hidden", "true")
      big.append(head, num)
      /* ---- the rows ---- */
      let items: any = [],
        marks: any = [],
        N = 0,
        P = 0,
        left = 0,
        loop = false,
        version = 0
      const id = (i: any) => (loop ? ((i % N) + N) % N : i),
        at: any = (i: any) => (N ? items[id(i)] : undefined)
      const prep = () => {
          items = o.items.map((d: any) => ({
            d,
            label: String(d.label),
            value: d.value,
            text:
              d.text !== undefined
                ? String(d.text)
                : typeof d.value === "number"
                  ? o.format(d.value)
                  : "",
            note: d.note || "",
            series: d.series && d.series.length ? d.series : null,
            year: null,
          }))
          N = items.length
          loop = N > 1 && (o.loop === null || o.loop === undefined ? N >= 15 : !!o.loop)
          P = items.reduce((a: any, d: any) => max(a, d.series ? d.series.length : 0), 0)
          left = Math.ceil(P / 2)
          version++
          if (names)
            ((names.innerHTML = ""),
              items.forEach((d: any) => {
                const n = document.createElement("div")
                n.setAttribute("role", "option")
                n.textContent = d.label + (d.text ? ", " + d.text : "")
                names.append(n)
              }))
          ;[...el.querySelectorAll("[role=option]")].forEach((n, i) => {
            if (!n.id) n.id = `light-list-${uid}-${i}`
          })
          ticks.innerHTML = ""
          marks = []
          if (o.ticks)
            for (let i = 0; i < P; i++) {
              const n = document.createElement("i")
              n.textContent = o.ticks[i] === undefined ? "" : o.ticks[i]
              ticks.append(n)
              marks.push(n)
            }
        },
        uid = ++count
      // a series, smoothed once: first half on the left side, second half on the right
      const curve = (d: any) => {
        const top = max(1e-9, ...d.series)
        return [
          [0, left],
          [left, P - left],
        ].map(([a, n]) =>
          Float32Array.from({ length: LUT + 1 }, (_, k) => {
            if (!n) return 0
            const u = (k / LUT) * n - 0.5
            let s = 0,
              w = 0
            for (let i = 0; i < n; i++) {
              const e = exp((-(i - u) * (i - u)) / 0.42)
              s += e * max(0, d.series[a + i] || 0)
              w += e
            }
            return s / w / top
          }),
        )
      }
      const year = (d: any, side: any, u: any) => {
        if (!d || !d.series) return 0
        if (!d.year) d.year = curve(d)
        const k = clamp(u, 0, 0.9999) * LUT,
          i = k | 0,
          a = d.year[side]
        return a[i] + (a[i + 1] - a[i]) * (k - i)
      }
      /* ---- the size: everything is drawn in units, one unit is k px. on a narrow screen the list gets slimmer, the words stay big enough to read ---- */
      let w = 0,
        h = 0,
        k = 1,
        c = 1,
        OUT = 704,
        LINE = 488,
        BODY = 310,
        G: any = 1,
        cut = 246,
        WIDE = 660,
        shift = 0,
        inner = 0.36,
        calmer = 1,
        dot = 3.2,
        family = "sans-serif",
        nb = 1,
        headPx = 22,
        R: any = null,
        tries = 0,
        dead = false
      const measure: any = () => {
        w = el.clientWidth
        h = el.clientHeight
        if (!w || !h) return false
        k = min(h / 720, w / 470)
        OUT = min(704, w / 2 / k - 8)
        c = OUT / 704
        const t = clamp((c - 0.37) / 0.63, 0, 1)
        LINE = OUT * mix(0.76, 488 / 704, t)
        BODY = LINE * mix(0.74, 310 / 488, t)
        G = (OUT - LINE) / 216
        WIDE = (OUT * 660) / 704
        cut = min(246, WIDE * 0.74)
        calmer = mix(0.62, 1, t)
        dot = o.dot || mix(2.5, 3.2, t)
        family = getComputedStyle(el).fontFamily
        const x: any = (measure.x = measure.x || document.createElement("canvas").getContext("2d"))
        const big_ = getComputedStyle(num),
          tight = 96 * (parseFloat(big_.letterSpacing) / parseFloat(big_.fontSize) || 0)
        x.font = `620 96px ${big_.fontFamily}`
        let wide = 1
        ;[...items]
          .sort((a, b) => b.text.length - a.text.length)
          .slice(0, 24)
          .forEach((d) => {
            wide = max(wide, x.measureText(d.text).width + d.text.length * tight)
          })
        nb = min(1, (2 * BODY * 0.92) / wide)
        shift = 0
        inner = 0.36
        if (cut < 246) {
          x.font = `500 26px ${family}`
          let a = 0,
            b = 0
          items.slice(0, 200).forEach((d: any) => {
            if (!d.text) return
            a = max(a, x.measureText(d.label).width)
            b = max(b, x.measureText(d.text).width)
          })
          shift = clamp(a + 12 - cut, 0, max(0, cut - b - 12) * 0.5)
          inner = clamp((b + shift + 26) / WIDE, 0.36, 0.66)
        } // on a phone long names borrow room from short numbers
        headPx = max(22 * k, 14)
        big.style.fontSize = 96 * k * nb + "px"
        head.style.fontSize = headPx + "px"
        head.style.maxWidth = 2 * BODY * k + "px"
        const gap = ((OUT - 30 * G - LINE) / max(1, left)) * k
        ticks.style.fontSize = max(11, 15 * k) + "px"
        ticks.style.display = gap >= 13 ? "" : "none"
        marks.forEach((n: any, i: any) => {
          n.style.transform = `translate(${(w / 2 + spot(i) * k).toFixed(1)}px,${(h / 2 + 30 * k).toFixed(1)}px)`
        })
        return true
      }
      const spot = (i: any) =>
        i < left
          ? -(OUT - 30 * G - ((i + 0.5) * (OUT - 30 * G - LINE)) / max(1, left))
          : LINE + ((i - left + 0.5) * (OUT - 30 * G - LINE)) / max(1, P - left) // where one number of the series sits
      const taper = (x: any) => {
        const v = x - BODY,
          L = LINE - BODY,
          q = clamp((v + sqrt(v * v + 0.0473 * L * L)) / 2 / L, 0, 1)
        return (1 - q) ** 1.75
      }
      let page = core.ground(el)
      const size: any = () => {
        if (dead || !measure()) return
        const more = {
            breathe: [h / 2 - 190 * k, h / 2 + 190 * k],
            mid: [(30 * k * BODY) / 310, (330 * k * BODY) / 310],
            unit: k,
            dot,
            ground: page,
            sheet: clamp(Math.ceil(k * min(devicePixelRatio || 1, 3) * 3) / 2, 1, 3),
          },
          look: any = [family, cut, shift, more.sheet, fonts, !R].join()
        if (look !== looked) {
          looked = look
          version++
        } // the labels are printed again only when they would look different
        if (!R) {
          try {
            R = Light.ribbons(el, {
              w,
              h,
              rows: ROWS,
              slots: SLOTS,
              lean: 0,
              plain: tries > 3,
              lost: () => {
                const old: any = R
                R = null
                if (old) old.destroy()
                if (++tries < 6) setTimeout(size, 400)
              },
              ...more,
            })
          } catch (e) {
            console.warn(e)
            tries = 9
            R = Light.ribbons(el, { w, h, rows: ROWS, slots: SLOTS, lean: 0, plain: true, ...more })
          }
          R.ink(ink, rest())
        }
        R.size(w, h, more)
        go_()
      }
      /* ---- labels: printed when their row comes into view ---- */
      const holds = Array(SLOTS).fill("")
      const short = (x: any, s: any, room: any) => {
        if (x.measureText(s).width <= room) return s
        let a = 0,
          b = s.length
        while (a < b) {
          const m = (a + b + 1) >> 1
          if (x.measureText(s.slice(0, m).trimEnd() + "…").width <= room) a = m
          else b = m - 1
        }
        return s.slice(0, a).trimEnd() + "…"
      }
      const tint = () => core.suit(o.color, page),
        rest = () => core.suit("silver", page),
        pens: any = () =>
          R && R.flat && core.bright(page) ? ["#0c0e12", "#5f656d"] : ["#fff", "#a6a6a6"]
      const label = (d: any) => (x: any) => {
        x.font = `500 26px ${family}`
        x.textBaseline = "middle"
        const [strong, soft] = pens()
        x.fillStyle = strong
        if (!d.text) {
          x.textAlign = "center"
          x.fillText(short(x, d.label, cut * 1.8), 0, 1)
          return
        }
        x.textAlign = "right"
        x.fillText(short(x, d.label, cut + shift - 12), shift - 12, 1)
        x.fillStyle = soft
        x.textAlign = "left"
        x.fillText(short(x, d.text, cut - shift - 12), shift + 12, 1)
      }
      let budget = 0,
        lit = -1,
        looked = "",
        fonts = 0
      const slot: any = (q: any) => {
        const s = ((q % SLOTS) + SLOTS) % SLOTS,
          key = version + ":" + id(q)
        if (holds[s] !== key) {
          if (budget <= 0) return -1
          budget--
          R.word(s, label(at(q)))
          holds[s] = key
        }
        return s
      }
      /* ---- state ---- */
      const pos = spring(o.active, 120, 21),
        open = spring(1, 80, 16),
        pk = spring(0, 200, 26),
        hov = Array(ROWS).fill(0)
      let eyed = now()
      const side = core.tone(el, el, () => self.eye()),
        words_ = () => {
          if (ink1.ink) big.style.color = ink1.ink
          else big.style.color = ""
        }
      let pick = -1,
        spotAt = 0,
        moved = -9,
        pulse = 9,
        drag: any = null,
        over: any = null,
        was = o.active,
        opened = o.active,
        row_ = NaN,
        hint = -1,
        hovAt = NaN,
        count_ = { from: 0, to: NaN, t: 1 },
        last = 0,
        mouse: any = null,
        resting = false,
        shown = 0,
        ink = tint(),
        ink0 = ink,
        ink1 = ink,
        ct = 1,
        paged = -1e9,
        wheelAt = -1e9,
        turned = 0,
        typed = "",
        typedAt = 0
      const go_ = () => {
          resting = false
          last = now()
          core.wake()
        },
        bound = (i: any) => (loop ? i : clamp(i, 0, max(0, N - 1))),
        roll: any = (n: any) => {
          over = null
          if (abs(n - pos.v) > 14) pos.v = n - 14 * Math.sign(n - pos.v)
          pos.to = drag ? bound(n) + (n - bound(n)) * 0.25 : bound(n)
          moved = now() / 1000
          pick = -1
          pk.to = 0
          go_()
        }
      /* ---- one picture. a band is worked out on one half and mirrored ---- */
      const HX = new Float64Array(STEPS + 1),
        HY = new Float64Array(STEPS + 1),
        HH = new Float64Array(STEPS + 1),
        HP = new Float64Array(STEPS + 1),
        HS = new Float64Array(STEPS + 1)
      let squash = 1,
        reachX = 0
      // two floors that meet at your eye: the upper one runs away up, the lower one runs away down, both to a far line. d = rows away from the middle
      const deep = (z: any) => 1 / (1 + max(z, 0) * 0.17)
      const bend = (d: any) => {
        const a = abs(d),
          n = min(a, 1),
          z = max(a - 1, 0),
          e = 96,
          f = deep(z),
          b = deep(z + 0.86),
          y = (e + 400 * (1 - (f + b) / 2)) * n * Math.sign(d),
          hh = mix(HB, 200 * (f - b), n),
          s = mix(1, deep(z + 0.43), n),
          lean = ((((b - f) / 2) * n) / hh) * Math.sign(d)
        squash = hh / HB
        for (let j = 0; j <= STEPS; j++) {
          const X = (WIDE * j) / STEPS
          HX[j] = X * s
          HY[j] = y
          HH[j] = hh
          HP[j] = X
          HS[j] = X * lean
        }
        reachX = HX[STEPS] * 0.94
      }
      // the open row is one light that never leaves the middle and never goes out. the rows dive into it on one side and come out on the other. on the way its two ends change from one row's numbers to the next
      const paint: any = (b: any) => {
        const base = bound(round(pos.v)),
          off = pos.v - base,
          here = at(base),
          next = at(base + (off < 0 ? -1 : 1)) || here,
          half_ = 0.5 * ss(0, 0.5, abs(off)),
          both = (r: any, u: any) =>
            half_ < 0.002 ? year(here, r, u) : mix(year(here, r, u), year(next, r, u), half_),
          C: any = R.COL,
          g = clamp(open.v, 0, 1.06),
          cx = w / 2,
          cy = h / 2,
          E = OUT - 30 * G,
          F = OUT - 44 * G,
          s2 = 2 * (((E - LINE) / max(1, left)) * 0.52) ** 2
        for (let n = 0; n < ROWS; n++) {
          const i = n % 2 ? HALF - (n + 1) / 2 : HALF + n / 2,
            q = base + i - HALF,
            mid = !n,
            d = mid ? 0 : q - pos.v,
            D = at(q),
            a = abs(d),
            o_ = mid && D ? 1 : 0,
            v = hov[i],
            near = exp(-a * 0.2),
            tail = (1 - ss(6.4, 8, a)) * (D ? 1 : 0.5) * (mid ? 1 : ss(0.56, 0.98, a)) // from the middle outwards, so the labels that matter are printed first
          if (tail <= 0) {
            for (let j = 0; j <= C; j++) R.band(i, j, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1)
            R.done(i, 0, 0)
            continue
          }
          bend(d)
          for (let j = 0; j <= C; j++) {
            const u = (j / C) * 2 - 1,
              r = u < 0 ? 0 : 1,
              q_ = abs(u),
              m = abs(j - STEPS),
              f = r ? 1 : -1
            let x = HX[m] * f,
              y = HY[m],
              hh = HH[m],
              t = HP[m] * f,
              sq = squash,
              white = 1 - v,
              reach = 6
            const s = (q_ - inner - 0.04) / (0.96 - inner),
              mo = s > 0 && D ? year(D, r, r ? s : 1 - s) : 0
            let l =
                (mix(
                  0.075 + 0.065 * near,
                  (0.15 + 0.4 * mo) * calmer * (0.45 + 0.55 * near) * (1 - 0.55 * ss(0.86, 1, q_)),
                  ss(inner, inner + 0.24, q_),
                ) +
                  0.26 * v) *
                tail *
                (1 - ss(0.72, 1, q_)),
              sol = tail * (1 - ss(0.8, 1, q_))
            if (o_ > 0) {
              const X = u * OUT,
                ax = abs(X),
                lm = clamp((ax - LINE) / (E - LINE), 0, 1),
                run =
                  pulse < 1.4
                    ? exp(-(((ax - BODY + 10 * G - pulse * 430 * c) / (51 * G)) ** 2)) *
                      (1 - pulse / 1.4)
                    : 0,
                yr =
                  ax > LINE - 30 * G
                    ? both(r, r ? lm : 1 - lm) *
                      ss(LINE - 34 * G, LINE + 14 * G, ax) *
                      (1 - ss(F, OUT - 12 * G, ax))
                    : 0,
                end = 1 - ss(OUT - 70 * G, OUT, ax),
                tc = o_ * pk.v * (1 - exp(-((X - spotAt) ** 2) / s2))
              const H = max(
                1.25,
                OPEN * mix(0.9, 1, g) * (1 + 0.012 * b) * taper(ax) +
                  17 * yr * (1 + 0.12 * b) +
                  4 * run,
              )
              x = mix(x, X, o_)
              y *= 1 - o_
              hh = mix(hh, H, o_)
              const lit =
                ax < LINE - 20 * G ? 1.04 : (0.62 + 0.5 * yr + 0.4 * run) * (1 - 0.62 * tc) * end
              l = mix(l, lit, o_)
              sol = mix(
                sol,
                ax < LINE - 90 * G ? 1 : mix(1, end * 0.9, ss(LINE - 90 * G, LINE, ax)),
                o_,
              )
              white = mix(white, 0, ss(0.1, 0.6, o_))
              reach = mix(reach, (ax < LINE ? 17 : 8 + 9 * yr) * (0.8 + 0.42 * b), o_)
              sq = mix(sq, 1.35, o_)
              t = mix(t, X / 1.25, o_)
            }
            R.band(
              i,
              j,
              cx + x * k,
              cy + y * k,
              hh * k,
              l,
              sol,
              white,
              reach * k,
              t,
              sq * k,
              HS[m] * f * (1 - o_),
              1,
            )
          }
          const see = D && !mid ? clamp((0.3 + 0.75 * near + 0.3 * v) * tail, 0, 1) : 0,
            s = see > 0.01 ? slot(q) : -1
          R.done(i, max(0, s), s < 0 ? 0 : see)
        }
      }
      /* ---- the open row: real text, so it is sharp and can be read by anything ---- */
      const put = (n: any, key: any, v: any) => {
          if (n["_" + key] !== v) {
            n["_" + key] = v
            if (key === "text") n.textContent = v
            else n.style[key] = v
          }
        },
        title = (d: any, i: any) =>
          i >= 0
            ? d.label + (o.points && o.points[i] !== undefined ? ", " + o.points[i] : "")
            : d.label + (d.note ? ", " + d.note : "")
      const words: any = () => {
        const b = bound(round(pos.v)),
          d = at(b),
          off = b - pos.v,
          e = d ? 1 - ss(0.4, 0.5, abs(off)) : 0
        if (d) {
          put(head, "text", title(d, pick))
          const to = goal(d)
          put(
            num,
            "text",
            to === null ? d.text : pick < 0 && shown === to ? d.text : o.format(shown),
          )
        }
        put(big, "opacity", e.toFixed(3))
        put(big, "transform", `translateY(calc(-50% + ${(off * 26 * k).toFixed(1)}px))`)
        put(ticks, "opacity", d && d.series ? "1" : "0")
        if (lit !== pick) {
          lit = pick
          marks.forEach((n: any, i: any) => n.toggleAttribute("data-on", i === pick))
        }
      }
      const goal = (d: any) =>
        pick >= 0 && d.series ? d.series[pick] || 0 : typeof d.value === "number" ? d.value : null
      const mark = (i: any) => {
        const all = el.querySelectorAll("[role=option]")
        for (const n of el.querySelectorAll("[role=option][aria-selected=true]"))
          n.setAttribute("aria-selected", "false")
        if (all[i]) {
          all[i].setAttribute("aria-selected", "true")
          el.setAttribute("aria-activedescendant", all[i].id)
        }
      }
      // a click is told at once, so what follows the list starts together with it. a scroll is told when it comes to rest
      const tell = () => {
        const r = round(pos.to)
        if (was === r) return
        was = r
        mark(id(r))
        if (o.onChange) o.onChange(id(r))
      }
      const quiet = () => Light.calm || !!el.closest('[data-light-motion="off"]')
      let calm = quiet() // no movement when the visitor or the page asks for it
      const self: any = {
        el,
        o,
        seen: false,
        still: false,
        set() {
          calm = quiet()
          go_()
        },
        place() {
          if (now() - eyed > 1000) self.eye()
        },
        eye() {
          eyed = now()
          const g = core.ground(el)
          if (g.join() === page.join()) return
          page = g
          ink = ink0 = ink1 = tint()
          ct = 1
          words_()
          if (R) R.ink(ink, rest())
          size()
        },
        step(n: any) {
          if (!R || !w || !N || resting) return false
          const T = n / 1000,
            dt = clamp((n - last) / 1000, 0, 0.05)
          last = n
          const idle: any = !(drag && drag.m) && T - moved > 0.16
          if (idle) pos.to = bound(round(pos.to))
          const still = idle && abs(pos.to - pos.v) < 0.34
          if (still) {
            if (opened !== round(pos.to)) {
              opened = round(pos.to)
              pulse = 0
            }
            tell()
          }
          open.to = still ? 1 : 0
          if (calm) {
            pos.end()
            open.end()
            pk.end()
            pulse = 9
          } else for (let i = 0; i < 4; i++) for (const s of [pos, open, pk]) s.step(dt / 4)
          pulse += dt
          if (pick >= 0) spotAt += (spot(pick) - spotAt) * (calm ? 1 : 1 - exp(-dt * 12))
          if (ct < 1) {
            ct = calm ? 1 : min(1, ct + dt / 0.35)
            ink = core.blend(ink0, ink1, ss(0, 1, ct))
            R.ink(ink, rest())
          }
          const base = bound(round(pos.v)),
            d = at(base),
            to = d ? goal(d) : null
          let busy =
            !idle ||
            pos.moving() ||
            open.moving() ||
            pk.moving() ||
            pulse < 1.4 ||
            ct < 1 ||
            (pick >= 0 && abs(spot(pick) - spotAt) > 0.3)
          const by = base - hovAt
          if (by) {
            const old = hov.slice()
            for (let i = 0; i < ROWS; i++) hov[i] = old[i + by] || 0
          }
          hovAt = base
          /* the tint belongs to its row and travels with it */ for (let i = 0; i < ROWS; i++) {
            const g: any = over === base + i - HALF && over !== base ? 1 : 0,
              e = g - hov[i]
            if (abs(e) < 0.004 || calm) hov[i] = g
            else {
              hov[i] += e * (1 - exp(-dt * 13))
              busy = true
            }
          }
          if (to === null) shown = 0
          else if (calm || row_ !== base || shown === to) {
            shown = to
            row_ = base
            count_.t = 1
            count_.to = to
          } else {
            if (count_.to !== to) {
              count_.from = shown
              count_.to = to
              count_.t = 0
            }
            count_.t = min(1, count_.t + dt / 0.5)
            shown = count_.t >= 1 ? to : mix(count_.from, to, 1 - (1 - count_.t) ** 3)
            busy = true
          }
          words()
          if (busy) {
            budget = 5
            R.live(paint, Light.breath(T), n)
            return true
          }
          if (mouse) {
            const f = rowAt(mouse[0], mouse[1])
            if (f !== over) {
              over = f
              return true
            }
          }
          pos.end()
          open.end()
          pk.end()
          budget = 99
          R.rest(paint)
          resting = true
          return false
        },
      }
      /* ---- hands ---- */
      let zoom_ = 1
      const place = (e: any) => {
          const r = el.getBoundingClientRect(),
            q = k * (zoom_ = core.zoomed(el, r))
          return [(e.clientX - r.left - r.width / 2) / q, (e.clientY - r.top - r.height / 2) / q]
        },
        inside = ([x, y]: any) => abs(x) < OUT && abs(y) < 335
      const rowAt = (x: any, y: any) => {
        if (abs(y) <= OPEN) return null
        const b = round(pos.v)
        let best = null,
          near = 1e9
        for (let i = 0; i < ROWS; i++) {
          const q = b + i - HALF,
            d = q - pos.v
          if (abs(d) < 0.5 || abs(d) > 7.4 || !at(q)) continue
          bend(d)
          if (abs(x) > reachX) continue
          let j = 0
          while (j < STEPS && HX[j + 1] < abs(x)) j++
          const e = abs(HY[j] - y) - HH[j]
          if (e < 6 && e < near) {
            near = e
            best = q
          }
        }
        return best
      }
      const pointAt = (x: any) => {
          let best = -1,
            near = 1e9
          for (let i = 0; i < P; i++) {
            const e = abs(spot(i) - x)
            if (e < near) {
              near = e
              best = i
            }
          }
          return best
        },
        point: any = (i: any) => {
          if (i === hint) return
          hint = i
          marks.forEach((n: any, j: any) => n.toggleAttribute("data-near", j === i))
        },
        choose = (i: any, told = false) => {
          if (i === pick) return
          if (pick < 0 && i >= 0) spotAt = spot(i)
          pick = i
          pk.to = i >= 0 ? 1 : 0
          if (o.onPick && !told) o.onPick(i)
          go_()
        },
        onLine = (x: any, y: any) =>
          abs(y) < 60 &&
          abs(x) > LINE &&
          abs(x) < OUT &&
          abs(pos.to - pos.v) < 0.3 &&
          P > 0 &&
          at(round(pos.v)) &&
          at(round(pos.v)).series
      // the wheel turns the list, but never holds the page: a page that is already moving keeps moving, a long scroll goes on down the page, and so does the end of a list
      const free = (dir: any) => {
        for (let e = el.parentElement; e; e = e.parentElement) {
          const r =
              e === document.scrollingElement ||
              (e === document.body && !document.scrollingElement),
            s = r ? "" : getComputedStyle(e).overflowY
          if (
            (r || s === "auto" || s === "scroll") &&
            e.scrollHeight > e.clientHeight + 1 &&
            (dir > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 1 : e.scrollTop > 0)
          )
            return true
        }
        return false
      }
      const on: any = {
        wheel: (e: any) => {
          const n = performance.now(),
            lines = e.deltaMode,
            d = e.deltaY * (lines ? 32 : 1)
          /* deltaMode is asked first: Firefox then answers in lines, the way a mouse wheel really turns */ if (
            !o.wheel ||
            e.ctrlKey ||
            !d ||
            abs(e.deltaX) > abs(e.deltaY) ||
            !inside(place(e))
          )
            return
          if (n - wheelAt > 350) turned = 0
          wheelAt = n
          const page = free(d)
          if (
            page &&
            (n - paged < 220 || turned > 9 || (!loop && (d > 0 ? pos.to >= N - 1 : pos.to <= 0)))
          )
            return
          if (!e.cancelable) return
          e.preventDefault()
          const u = abs(e.wheelDeltaY || 0),
            part = lines && u > 9 && u < 120 ? u / 120 : 0,
            /* a smooth wheel sends a notch in small parts */ notch =
              !part && (lines || abs(d) >= 60),
            s = notch ? Math.sign(d) : part ? Math.sign(d) * part : d / 110
          turned += abs(s)
          roll(
            (notch ? round(pos.to) : pos.to) + s,
          ) /* one notch of a wheel = one row, never by its size: Firefox on Windows doubles it, and everyone can set their own */
        },
        keydown: (e: any) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return
          const b = round(pos.to),
            j =
              e.key === "ArrowDown"
                ? 1
                : e.key === "ArrowUp"
                  ? -1
                  : e.key === "PageDown"
                    ? 5
                    : e.key === "PageUp"
                      ? -5
                      : 0,
            d = at(b)
          if (j) roll(b + j)
          else if (e.key === "Home") roll(b - id(b))
          else if (e.key === "End") roll(b - id(b) + N - 1)
          else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && d && d.series) {
            const s = e.key === "ArrowRight" ? 1 : -1
            choose(pick < 0 ? (s > 0 ? 0 : P - 1) : clamp(pick + s, 0, P - 1))
            say.textContent = title(d, pick) + ", " + o.format(d.series[pick] || 0)
          } else if (e.key === "Escape" && pick >= 0) choose(-1)
          else if (e.key.length === 1 && e.key !== " ") {
            const n = now()
            typed = n - typedAt > 700 ? e.key : typed + e.key
            typedAt = n
            const t = typed.toLowerCase()
            for (let i = typed.length > 1 ? 0 : 1; i < N; i++) {
              const q = b + i,
                r = loop ? q : ((q % N) + N) % N
              if (at(r).label.toLowerCase().startsWith(t)) {
                roll(r)
                break
              }
            }
          } else return
          e.preventDefault()
          if (!e.repeat) tell()
        },
        pointerdown: (e: any) => {
          if (e.button) return
          const [x, y] = place(e),
            line =
              onLine(x, y) ||
              (e.pointerType !== "mouse" &&
                abs(y) < OPEN &&
                abs(x) > BODY &&
                P > 0 &&
                onLine(LINE + 1, 0))
          drag = {
            had: pick,
            id: e.pointerId,
            y: e.clientY,
            x: e.clientX,
            p: pos.to,
            m: false,
            line,
            over: rowAt(x, y),
            v: 0,
            at: e.clientY,
            t: now(),
          }
          if (line) choose(pointAt(x))
        },
        pointermove: (e: any) => {
          const [x, y] = place(e)
          mouse = e.pointerType === "mouse" ? [x, y] : null
          if (drag && drag.id === e.pointerId) {
            const d = e.clientY - drag.y,
              n = now()
            if (drag.line) {
              if (abs(e.clientX - drag.x) > 3) {
                drag.had = -2
                hold(e)
                choose(pointAt(x))
              }
              if (abs(d) < 14 || abs(d) < abs(e.clientX - drag.x)) return
              drag.line = false
              drag.y = e.clientY
              return
            }
            if (!drag.m && abs(d) > 6) {
              drag.m = true
              drag.y = e.clientY
              hold(e)
              pos.k = 620
              pos.d = 50
            }
            if (drag.m) {
              const dt = max(1, n - drag.t)
              drag.v = mix(drag.v, (e.clientY - drag.at) / dt, min(1, dt / 40))
              drag.t = n
              drag.at = e.clientY
              roll(drag.p - (e.clientY - drag.y) / (58 * k * zoom_))
            }
            return
          }
          if (!mouse) return
          const p = onLine(x, y) ? pointAt(x) : -1,
            f = p < 0 ? rowAt(x, y) : null
          el.style.cursor = f !== null || p >= 0 ? "pointer" : ""
          point(p)
          if (f !== over) {
            over = f
            go_()
          }
        },
        pointerup: (e: any) => {
          if (!drag || drag.id !== e.pointerId) return
          const d = drag
          drag = null
          pos.k = 120
          pos.d = 21
          if (d.m) {
            const v = now() - d.t > 70 ? 0 : d.v
            roll(round(pos.to - clamp((v * 190) / (58 * k * zoom_), -7, 7)))
            moved = -9
          } else if (d.line) {
            if (d.had === pick) choose(-1)
          } else if (d.over !== null) {
            roll(d.over)
            tell()
          }
          go_()
        },
        pointercancel: () => {
          if (!drag) return
          drag = null
          pos.k = 120
          pos.d = 21
          roll(round(pos.to))
        },
        pointerleave: () => {
          mouse = null
          if (drag) return
          if (over !== null) {
            over = null
            go_()
          }
          point(-1)
        },
      }
      const hold = (e: any) => {
          try {
            el.setPointerCapture(e.pointerId)
          } catch {
            /* the finger is already gone */
          }
        },
        onScroll = () => {
          paged = performance.now()
        },
        reprint = () => {
          fonts++
          size()
        }
      for (const n in on)
        el.addEventListener(n, on[n], n === "wheel" ? { passive: false } : undefined)
      addEventListener("scroll", onScroll, { passive: true, capture: true })
      const see = new IntersectionObserver(
          (e) => {
            self.seen = e[e.length - 1].isIntersecting
            if (self.seen && !resting) go_()
          },
          { rootMargin: "96px" },
        ),
        ro = new ResizeObserver(() => {
          if (el.clientWidth !== w || el.clientHeight !== h) size()
        })
      let wide = devicePixelRatio
      const zoom = () => {
        if (devicePixelRatio !== wide) {
          wide = devicePixelRatio
          size()
        }
      }
      addEventListener("resize", zoom)
      prep()
      pos.v = pos.to = was = bound(clamp(round(o.active), 0, max(0, N - 1)))
      size()
      {
        const d = at(was)
        if (d) shown = goal(d) || 0
        mark(id(was))
      }
      see.observe(el)
      ro.observe(el)
      core.all.add(self)
      core.watch()
      words_()
      if (document.fonts) {
        document.fonts.load(`500 26px ${family}`).then(reprint, () => {})
        document.fonts.addEventListener("loadingdone", reprint)
      }
      go_()
      const api: any = {
        el,
        go(i: any) {
          const b = round(pos.to)
          if (i === id(b)) return api
          let d = i - id(b)
          if (loop && abs(d) > N / 2) d -= Math.sign(d) * N
          roll(b + d)
          if (!self.seen) tell()
          /* off the screen nothing moves, so it says at once where it is */ return api
        },
        pick(i: any) {
          choose(i >= 0 && i < P ? round(i) : -1, true)
          return api
        },
        set(n: any) {
          const old = id(round(pos.to))
          Object.assign(o, n)
          if ("color" in n) {
            ink0 = ink
            ink1 = tint()
            ct = 0
            words_()
          }
          if (["items", "format", "points", "ticks", "loop"].some((x) => x in n)) {
            prep()
            const i = clamp(old, 0, max(0, N - 1))
            pos.v = pos.to = was = i
            pick = -1
            pk.to = 0
            mark(i)
            size()
          } else if ("dot" in n || n.regound) size()
          if ("active" in n) api.go(clamp(round(o.active), 0, max(0, N - 1)))
          go_()
          return api
        },
        destroy() {
          dead = true
          side.stop()
          core.all.delete(self)
          see.disconnect()
          ro.disconnect()
          removeEventListener("resize", zoom)
          removeEventListener("scroll", onScroll, { capture: true })
          if (document.fonts) document.fonts.removeEventListener("loadingdone", reprint)
          for (const x in on) el.removeEventListener(x, on[x])
          if (R) R.destroy()
          R = null
          for (const x of [names, say, hand, big, ticks]) if (x) x.remove()
          el.classList.remove("light-list")
          el.style.cursor = ""
          el.removeAttribute("aria-activedescendant")
          if (!had.role) el.removeAttribute("role")
          if (had.tab === null) el.removeAttribute("tabindex")
        },
        get state() {
          return {
            row: id(round(pos.to)),
            at: pos.v,
            open: open.v,
            pick,
            over,
            drag: !!drag,
            resting,
            printed: R ? R.printed : 0,
            frames: R ? R.frames : 0,
            flat: R ? R.flat : null,
            sharp: R ? R.sharpness : 0,
            k,
            OUT,
            LINE,
            BODY,
          }
        },
      }
      return api
    }
  }
  return root.Light.list
}
