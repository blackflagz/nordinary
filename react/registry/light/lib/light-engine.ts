// Nordinary, MIT licence, (c) 2026 Hamza Atabrour
// Soft dot light for buttons, boxes, backgrounds, loading and bars. No dependencies.
// Every light on the page is printed by one shared WebGL context, so a page can hold many.

export type LightColorName =
  "silver" | "ice" | "cobalt" | "argon" | "hydrogen" | "neon" | "sodium" | "barium" | "mercury"
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, prefer-const */
/** A ready-made name or any CSS color. */
export type LightColor = LightColorName | (string & {})
export type LightMotion = "still" | "breathe" | "ripple" | "flow" | "sheen" | "follow"
export type LightKind = "button" | "small" | "aura" | "field" | "load" | "bars"
export type LightOptions = {
  color?: LightColor
  rest?: LightColor | number
  motion?: LightMotion
  speed?: number
  dot?: number
  value?: number | null
  values?: number[]
  on?: number
  solid?: number
  /** Which bar is only tinted, -1 = none. */
  near?: number
  pour?: number
  gap?: number
  radius?: number
  quiet?: boolean
  frame?: (...values: unknown[]) => void
}
export type LightHandle = {
  set: (options: LightOptions) => LightHandle
  hold?: (on: boolean) => LightHandle
  destroy: () => void
}

let engine: any = null

/** Puts a light on an element. Call it in the browser, after the element is on the page. */
export function createLight(
  kind: LightKind,
  element: HTMLElement,
  options: LightOptions = {},
): LightHandle {
  engine ??= start()
  return engine[kind](element, options)
}

/** The engine itself, for pieces that live in their own file. Only in the browser. */
export function lightCore(): any {
  return (engine ??= start())
}

function start() {
  const STILL = matchMedia("(prefers-reduced-motion:reduce)").matches
  let calm = STILL
  // no movement: the visitor asked their computer for it, or a parent says data-light-motion="off". looked up again when that changes
  const hush = (a: any) => a.hush ?? (a.hush = STILL || !!a.el.closest('[data-light-motion="off"]'))
  const clamp = (x: any, a: any, b: any) => Math.min(b, Math.max(a, x)),
    smooth = (x: any) => ((x = clamp(x, 0, 1)), x * x * (3 - 2 * x))

  /* ---------- color: one color in, a whole light out ---------- */
  const hex = (s: any) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)
  const lin = (v: any) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
    gam = (v: any) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
  const toLch = (c: any) => {
    const [r, g, b] = c.map(lin),
      l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360]
  }
  const raw = (L: any, C: any, H: any) => {
    const a = C * Math.cos((H * Math.PI) / 180),
      b = C * Math.sin((H * Math.PI) / 180),
      l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
      m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
  }
  const fromLch = (L: any, C: any, H: any) => {
    let c = raw(L, C, H)
    for (let i = 0; i < 40 && c.some((v) => v < -0.0005 || v > 1.0005); i++) {
      C *= 0.95
      c = raw(L, C, H)
    }
    return c.map((v) => clamp(gam(clamp(v, 0, 1)), 0, 1))
  } // too strong for a screen: calmer, same hue
  // real light changes hue as it gets brighter: blue goes to cyan, red to orange, violet to pink. degrees to add, by hue
  const TURN = [
    [0, 26],
    [29, 34],
    [60, 28],
    [90, 12],
    [110, 2],
    [145, 4],
    [170, 8],
    [200, 0],
    [236, -21],
    [262, -24],
    [290, 8],
    [310, 20],
    [335, 22],
    [360, 26],
  ]
  const turn = (h: any) => {
    const i = TURN.findIndex((p) => p[0] > h) || 1,
      [a, x] = TURN[i - 1],
      [b, y] = TURN[i]
    return x + ((y - x) * (h - a)) / (b - a)
  }
  const white = [1, 1, 1],
    mix = (a: any, b: any, t: any) => a.map((v: any, i: any) => v + (b[i] - v) * t),
    css = (c: any) => "rgb(" + c.map((v: any) => Math.round(v * 255)).join(" ") + ")"
  // fill: top of the button. hot: the bright core. deep: the color of the far, weak light
  const make = (c: any) => {
    let [L, C, H] = toLch(c)
    L = clamp(L, C < 0.025 ? 0.84 : 0.64, 0.93)
    const U = turn(H),
      sun = Math.exp(-(((H - 110) / 42) ** 2)) // yellow and green stay strong when they are bright, other hues go pale
    let D = H - U * (H < 70 || H > 330 ? 0.4 : 0.8)
    if (H > 180 && H < 268) D = Math.min(D, 263) // blue stays blue, never violet
    return {
      fill: fromLch(L, C, H),
      hot: fromLch(
        Math.max(0.9 + 0.05 * sun, L + 0.03),
        Math.min(C * (0.56 + 0.24 * sun), 0.1 + 0.06 * sun),
        H + U,
      ),
      deep: fromLch(clamp(L - 0.16, 0.5, 0.66), C * 1.35, D),
    }
  }
  const own = (fill: any, hot: any, deep: any) => ({
    fill: hex(fill),
    hot: hex(hot),
    deep: hex(deep),
  })
  // ready-made. most are named after the gas or metal that glows in that color
  const colors: any = {
    silver: own("#d4d8dd", "#ffffff", "#85898f"),
    ice: own("#35bcff", "#a6e9ff", "#0580ee"),
    cobalt: make(hex("#4c8dff")),
    argon: make(hex("#a277ff")),
    hydrogen: make(hex("#ff5fa8")),
    neon: make(hex("#ff5a3c")),
    sodium: make(hex("#ffb02e")),
    barium: make(hex("#a8e635")),
    mercury: make(hex("#2fe0b5")),
  }
  let probe: any
  const exact: any = (v: any) => {
      probe =
        probe || document.createElement("canvas").getContext("2d", { willReadFrequently: true })
      probe.clearRect(0, 0, 1, 1)
      probe.fillStyle = "#d4d8dd"
      probe.fillStyle = v
      probe.fillRect(0, 0, 1, 1)
      const p = probe.getImageData(0, 0, 1, 1).data
      return [p[0] / 255, p[1] / 255, p[2] / 255]
    },
    color = (v: any) => (v && v.fill ? v : colors[v] || make(exact(v)))
  const blend = (a: any, b: any, t: any) =>
    t <= 0
      ? a
      : t >= 1
        ? b
        : {
            fill: mix(a.fill, b.fill, t),
            hot: mix(a.hot, b.hot, t),
            deep: mix(a.deep, b.deep, t),
            rim: mix(rimOf(a), rimOf(b), t),
            ink: t < 0.5 ? a.ink : b.ink,
          }
  /* the same color on every page. a chosen color is shown exactly, dark ones too, words turn white on them. on a bright page the far light keeps more of the color itself, a pale deep blue would look violet there,
   the thin line around it is the color and not white, and silver becomes graphite */
  const lum = (c: any) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]),
    bright = (g: any) => lum(g) > 0.18,
    rimOf = (c: any) => c.rim || mix(c.hot, white, 0.6),
    GRAPHITE = {
      fill: hex("#282c33"),
      hot: hex("#14171c"),
      deep: hex("#565c66"),
      rim: hex("#282c33"),
      ink: "#fff",
    }
  const toward = (a: any, b: any, ok: any) => {
    let t = 0
    while (t < 1 && !ok(mix(a, b, t))) t += 0.02
    return mix(a, b, Math.min(t, 1))
  }
  const suit = (v: any, g: any) => {
    const c = color(v),
      w = bright(g)
    if (c === colors.silver) return w ? GRAPHITE : c
    const f = (v && v.fill) || colors[v] ? c.fill : exact(v),
      l = lum(f),
      top = Math.max(...f, 0.004)
    if (l < 0.182) {
      const vivid = top - Math.min(...f) < 0.055 ? hex("#c4c9d0") : f.map((x: any) => x / top),
        up = (a: any, b: any) => toward(b, a, (x: any) => lum(x) <= 0.172),
        hot = up(up(f, vivid), white)
      return {
        fill: f,
        hot: mix(f, w ? up(f, vivid) : hot, w ? 0.3 : 0.62),
        deep: vivid,
        rim: w ? f : mix(hot, white, 0.25),
        ink: "#fff",
      }
    }
    if (!w)
      return f.every((x: any, i: any) => Math.abs(x - c.fill[i]) < 0.006) ? c : { ...c, fill: f }
    return {
      fill: f,
      hot: c.hot,
      deep: mix(c.deep, f, 0.55),
      rim: toward(f, c.deep, (x: any) => lum(x) <= 0.475),
    }
  }

  /* ---------- the print: light in, soft round dots out ---------- */
  const motions = ["still", "breathe", "ripple", "flow", "sheen", "follow"]
  const VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}"
  const FS = (
    k: any,
    own: any,
  ) => `precision highp float;precision highp sampler2D;varying vec2 v;const float kind=${k}.;
uniform vec2 px,ptr;uniform vec4 box;uniform float cell,dpr,amount,focus,grain,ra,len,b,ice,ph,move,str,t,lean,near;uniform vec3 g,deep,hot;uniform vec4 e;uniform sampler2D data;uniform vec3 deep2,hot2,fill1,fill2,edge,edge1,line1,line2;float own_,top_,rim_,dots_,line_,fringe_=0.;
float rnd(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// every light gives back: how bright (x) and how far from its source (y, 1 = about one length)
vec2 button(vec2 p){float h=box.w,A=box.z*.5,Y=p.y-box.y,y=Y/h,X=abs(p.x-box.x-A-lean*h*.8*pow(max(y-.75,0.),1.3)),k=min(X/A,1.15);
 float smile=h*(1.13-.05*(1.-b)-.24*k*k);                                                       // solid light down to this curve: past the lower edge in the middle, a little above it at the sides
 float t1=min(max(Y-ra,0.)/max(h-ra,1.),1.3),B=A-.4+h*(.05*t1+.1*t1*t1);vec2 o=vec2(max(X-B,0.),max(Y-smile,0.));if(Y<ra){vec2 w=vec2(max(X-A+ra,0.),ra-Y);float n=max(length(w),1e-4);o=w/n*max(n-ra+.4,0.);} // the sides are one curve: straight under the round corner, then they open out. no pinch, no bulge
 float grow=mix(.84,1.14,b),sx=.45+h*smoothstep(.4,2.3,y)*grow,sy=Y<ra?.45:h*grow;dots_=mix(1.,smoothstep(3.,14.,sx),smoothstep(-9.,-1.,X-B)); // the side stays sharp as long as the button is there and melts below it. dots come to the edge only where it is soft enough for them: on a sharp edge they bite notches
 float e=length(o/vec2(sx,sy));e*=1.-ice*.1*sin(e*2.4-ph)*smoothstep(0.,.8,e);
 return vec2(1.15*clamp(.68*exp(-1.35*e*e)+.32*exp(-1.1*e),0.,1.),e*.55);}
vec2 aura(vec2 q){float H=len,A=box.z*.5,Y=(q.y-box.y),y0=box.y+box.w*.55,n=max((q.y-y0)/H,0.),X=abs(q.x-box.x-A-lean*46.*pow(max(n,0.),1.2)),halo=.17*(.88+.3*b),tail=1.5*(1.08-.2*b),core=.08;
 float bd=A+.24*H*pow(n,1.55),s=1.1+.26*H*pow(n,1.15),side=1.-smoothstep(-s,s*1.7,X-bd);side*=side;
 float xn=X/A,d=(q.y-(box.y+box.w+.03*H-.08*H*xn*xn))/H;
 float hz=d/(core*2.6),line=d<0.?exp(-d*d/(2.*core*core)):1./(1.+hz*hz),wash=smoothstep(-1.05,.05,d)*exp(-max(d,0.)*tail*1.9);
 float hug=exp(-pow((X-bd)/(s*1.1+1.5),2.))*exp(-n*5.)*smoothstep(-.32,.02,(q.y-y0)/H);
 vec2 bx=vec2(X,abs(Y-box.w*.5))-vec2(A,box.w*.5)+ra;float sd=length(max(bx,0.))+min(max(bx.x,bx.y),0.)-ra,inside=1.-smoothstep(-.6,.6,sd);
 float yy=clamp(Y/box.w,0.,1.),up=mix(.16,1.,smoothstep(-.05,.85,yy)),R=halo*H*mix(.45,1.,yy); // faint over the top edge, stronger down the sides, strongest low
 float au=.8*up*mix(exp(-max(sd,0.)/R)*.55+exp(-max(sd,0.)/(R*.22))*.45,.2*(exp(min(sd,0.)/(R*.6))*.5+exp(min(sd,0.)/(R*.12))*.28),inside);
 float w=(side*(line*.62+wash*.5)+hug*.42)*smoothstep(box.y-2.,box.y+box.w*.45,q.y)*mix(1.,.3,inside)+au;
 return vec2(1.14*(1.-exp(-1.12*w*(.86+.24*b)))*mix(1.,.5,inside),sd<0.?-1.:(sd+40.*min(xn*xn,1.8))/130.);} // -1: inside the box, where the text is. no wave there
vec2 field(vec2 q){float W=box.z,H=box.w,x=(q.x-box.x-W*.5-lean*W*.06)/(W*.5),y=(box.y+H-q.y)/H,arc=.055*(1.-.9*x*x)+.012*b,d=y-arc,m=1.-.5*x*x,z=.86+.22*b; // a horizon: the light rises from the lower edge
 float L=d<0.?1.:.6*exp(-pow(d/(.085*z),2.))+.27*exp(-d/(.17*z))+.13*exp(-d/(.42*z));return vec2(L*m*1.02,max(d,0.)*3.2);}
float far(vec2 q){vec2 a=box.zw*.5,d=abs(q-box.xy-a)-a+ra;return length(max(d,0.))+min(max(d.x,d.y),0.)-ra;} // px from a rounded box, minus = inside
// bars: things that are light. a sharp top edge that says the value, solid under it, then it melts and pours down.
// e = how many, gap, solid px, pour (share of the way to the floor, or px when it is one row). data = top (two bytes) and brightness of each
vec2 bars(vec2 q){float N=e.x,pw=(box.z+e.y)/N,A=(pw-e.y)*.5,sum=0.,blue=0.,tops=0.,all_=0.,dot_=0.,floor_=box.y+box.w,at=${own ? "floor((q.x-box.x+e.y*.5)/pw)" : "0."};
 {float k=at,in_=step(0.,k)*step(k,N-.5);vec4 t=texture2D(data,vec2((clamp(k,0.,N-1.)+.5)/N,.5));
  float cx=box.x+pw*k+A,X=abs(q.x-cx),top=box.y+box.w*(t.r*255.*256.+t.g*255.)/65535.,Y=q.y-top,S=N<1.5?e.z:max(1.,min(e.z,(floor_-top)*.74)),pour=N<1.5?e.w:max(14.,(floor_-top-S)*e.w),y=Y/S,u=min(X/A,1.1),t1=N<1.5?clamp((Y-ra)/max(box.w-ra,1.),0.,1.5):0.,B=A+lean*.5*(t1+t1*t1); // lean: the sides of a small button open out, slowly under the shoulder, more at the base
  float smile=S*(1.-(N<1.5?.1:.26)*u*u);vec2 o=vec2(max(X-B,0.),max(Y-smile,0.)),z=vec2(.9+(N<1.5?pour*.9:min(pour*.2,pw*.2))*smoothstep(.5,2.2,y),pour);float in2=B-X;if(Y<ra){vec2 w=vec2(max(X-A+ra,0.),ra-Y);float n=max(length(w),1e-4);o=w/n*max(n-ra,0.);z=vec2(.9);in2=min(in2,ra-n);}
  float n=length(o/z),l=1.15*(.68*exp(-1.35*n*n)+.32*exp(-1.1*n))*(Y<0.?exp(Y*1.6):1.);float m=step(0.,Y),D=-in2;if(N>1.5){float hh=max(floor_-top,1.),r=min(ra,hh*.5);vec2 d=vec2(X-A,abs(Y-hh*.5)-hh*.5)+r;D=length(max(d,0.))+min(max(d.x,d.y),0.)-r;m=1.-smoothstep(-.6,.6,D);in2=-D;in_*=smoothstep(2.,26.,floor_-top);float f=max(Y-smile,0.)/pour;l=max(1.15*(.68*exp(-1.35*f*f)+.32*exp(-1.1*f)),.14)*m;line_+=in_*min(t.b*2.,1.)*(1.-smoothstep(.35,1.05,abs(D+.5)));}l*=in_;float w=t.b*2.,a=l*min(w,1.),a4=a*a*a*a;sum+=a4;blue+=a4*max(w-1.,0.);dot_+=a4*smoothstep(.62,1.08,y);float in3=N>1.5?m:step(0.,in2)*step(0.,Y);if(N<1.5)fringe_+=near*in_*(1.-in3)*(1.-smoothstep(.15,1.,y));tops+=in3*in_*min(w,1.)*(1.-smoothstep(.15,1.,y));rim_+=in3*in_*min(w,1.)*(1.-smoothstep(.7,1.9,in2))*(1.-smoothstep(.3,1.,y));}
 float w4=max(sum,1e-9);own_=blue/w4;dots_=dot_/w4;top_=min(tops,1.);return vec2(min(sqrt(sqrt(sum)),1.15),N>1.5&&sum>0.?-1.:1.);}
// load: the card itself is the progress. light fills it from the left, melts at its front and falls out under the part that is done. at the end the whole card is lit, like the button
// e = how far (below 0: nobody knows), softness of the front in px, how far it falls in px, finished (0 to 1)
vec2 load(vec2 q){float X=q.x-box.x,Y=q.y-box.y,W=box.z,H=box.w,y=Y/H,D=far(q),in_=1.-smoothstep(-.6,.6,D);own_=1.;dots_=1.;top_=0.;
 if(e.x<0.){float u=(X-W*(.5+.42*sin(t*1.45)))/(W*.17),l=.46*exp(-u*u)*mix(.3,1.,clamp(y,0.,1.));return vec2(l*max(in_,step(H*.5,Y)*.7*exp(-max(D,0.)/(e.z*.22))),1.);}
 float yn=clamp(y,0.,1.)*2.-1.,F=e.x*W-e.y*.35*(1.-e.x)+e.w*e.y*2.6-e.y*.24*yn*yn*(1.-e.w),k=abs(X/W*2.-1.),drop=max(Y-H+min(H*.16,24.)*k*k,0.)/e.z,side=max(-X,X-W)/(.9+e.z*.6*smoothstep(H*.5,H+e.z*.8,Y)),ahead=max(X-F,0.)/e.y;side=max(side,0.);
 if(Y<ra)side=max(length(vec2(max(max(ra-X,X-W+ra),0.),ra-Y))-ra,0.)/.9;
 float n2=ahead*ahead+side*side+drop*drop,n=sqrt(n2),l=1.15*(.68*exp(-1.35*n2)+.32*exp(-1.1*n))*(Y<0.?exp(Y*1.6):1.)*smoothstep(0.,.012,e.x),lit_=step(X,F)*in_;
 top_=lit_*(1.-smoothstep(.08,.98,y))*(1.-smoothstep(F-2.6*e.y,F,X));rim_=lit_*(1.-smoothstep(.7,1.9,-D))*(1.-smoothstep(.15,.7,y))*(1.-smoothstep(F-.6*e.y,F,X));
 // on the way the card stays a crisp lit panel with a little light under it. when it is finished it opens into the button
 float on=1.15*(.68*exp(-1.35*ahead*ahead)+.32*exp(-1.1*ahead))*smoothstep(0.,.012,e.x),under=.62*exp(-max(D,0.)/(e.z*.42))*smoothstep(H*.55,H+2.,Y);l=mix(on*mix(under,1.,in_),l,e.w);
 dots_=smoothstep(.02,.4,ahead*ahead+drop*drop+side*side*smoothstep(H*.5,H,Y));if(e.w<.5&&D>0.)dots_=1.;return vec2(l,D<0.&&e.w<.5?-1.:1.);}
// glyph: a line drawing that is its own light. its glow is worked out once on a small map
vec2 glyph(vec2 q){own_=1.;dots_=1.;top_=0.;float a=texture2D(data,q/(px/dpr)).r*1.35;return vec2(a*mix(.8,1.12,b),1.-a*.5);}
vec2 light(vec2 q){return kind>8.5?glyph(q):kind>6.5?load(q):kind>5.5?bars(q):kind<.5?button(q):kind<1.5?aura(q):field(q);}
// movements: only the dots move. where the wave passes they get small, crisp and bright, elsewhere they rest. the light keeps its shape
float wave(vec2 q,float D){
 if(move<1.5||D<0.)return 0.;
 if(move<2.5){float c=.5+.5*sin(D*(kind>1.5?9.:kind>.5?7.:8.)-t*2.4);return c*c*smoothstep(.0,.3,D);}
 if(move<3.5)return 0.;
 if(move<4.5){float w=kind>1.5?box.z:box.z+box.w*(kind>.5?3.:4.),s=(q.x-box.x-box.z*.5+(q.y-box.y-box.w*.5)*.5)/w,e=(s+1.05-2.1*mod(t/4.2,1.))/.11;return exp(-e*e);}
 vec2 e=(q-ptr)/(kind>1.5?170.:kind>.5?120.:95.);return exp(-dot(e,e))*near;}
// flow: one soft pool of light glides from side to side, the rest dims a little. no pattern in the dots
float glide(vec2 q,float D){if(move<2.5||move>3.5||D<0.)return 1.;float w=box.z*.5,e=(q.x-box.x-w)/(w*(kind<.5?1.5:1.))-.74*sin(t*.9);return mix(1.,mix(.5,1.22,exp(-1.5*e*e)),str*mix(kind<.5?0.:.5,1.,smoothstep(0.,.55,D)));}
vec3 ramp(float l){float k=smoothstep(0.,1.1,l);vec3 tint=deep/max(max(deep.r,deep.g),deep.b);return g+(hot*mix(tint,vec3(1.),k*k)-g)*k;}
void main(){const float R=.70710678;mat2 M=mat2(R,-R,R,R);vec2 f=vec2(v.x,1.-v.y)*px,rf=M*(f-.5),id=floor(rf/cell),q=(rf-(id+.5)*cell)/cell,ct=((id+.5)*cell)*M+.5; // a turned grid of round dots, like fine print
 vec2 c=light(ct/dpr);rim_=0.;line_=0.;fringe_=0.;vec2 p=light(f/dpr);c.x*=glide(ct/dpr,c.y);p.x*=glide(f/dpr,p.y);c.x=clamp(c.x,p.x*.55,p.x*1.7);if((kind>.5&&kind<1.5||kind>2.5)&&c.y*p.y<0.)c=p; // big dots are cut where the light ends: never past the button's edge, never into the box
 float wc=wave(ct/dpr,c.y)*str,wp=wave(f/dpr,p.y)*str,K=move<1.5?0.:kind>.5&&kind<1.5?.34:move<3.5?.42:.6;float Lc=c.x*(1.+K*wc*(1.+clamp(c.y,0.,1.4))),Lp=p.x*(1.+K*wp*(1.+clamp(p.y,0.,1.4)));
 float rest=move>1.5&&move<2.5&&c.y>=0.?str:0.,melt=smoothstep(.1,.95,c.x)*(1.-.45*wc),s=mix(.215,.46,sqrt(melt))*mix(1.+.1*rest,.86,wc),blob=exp(-dot(q,q)/(2.*s*s)),am=min(amount*mix(1.,1.-focus,melt)*mix(1.-.55*rest,1.35,wc),1.);if(kind<.5)am*=dots_*smoothstep(.38,.85,(f.y/dpr-box.y)/box.w);if(kind>5.5)am*=dots_*(1.-smoothstep(.8,1.05,p.x)); // dots melt together in the bright core, and come into focus as the light fades
 float l=mix(Lp,Lc*blob/(6.2832*s*s),am);l+=(rnd(floor(f)+.5)+rnd(floor(f)+91.5)-1.)*(.006+grain*.22*sqrt(max(Lp,0.))*(1.-.6*melt));
 if(kind>2.5){float k=smoothstep(0.,1.1,l);vec3 C=ramp(l)-g;if(kind>5.5){vec3 T=deep2/max(max(deep2.r,deep2.g),deep2.b);C=mix(C,hot2*mix(T,vec3(1.),k*k)*k,own_);C=mix(C,mix(fill1,fill2,own_)*k,min(fringe_,1.)); /* on a white page the soft pixel just outside the edge is the color itself, not its pale light */C=mix(C,mix(fill1,fill2,own_),top_);C=mix(C,mix(edge1,edge,own_),min(rim_,1.)*.75);k=max(k,top_);C=max(C,mix(line1,line2,own_)*line_*.34);k=max(k,line_*.34);}gl_FragColor=vec4(C,k);return;} // these lie on top of any ground
 vec3 o=ramp(l);float al=clamp(smoothstep(0.,1.1,l)*40.-.02,0.,1.);gl_FragColor=vec4(max(o-g*(1.-al),0.)*step(.002,al),al);}` // no light = see-through, so the page's own ground shows
  // the inside of a lit button: dots grow from below until it is full, and small bright dots keep travelling through it. e = how full, dot distance, time, how strong the small dots are
  const FLOOD = `precision highp float;varying vec2 v;uniform vec2 px;uniform float dpr;uniform vec4 e;uniform vec3 fill1,hot2;
void main(){vec2 S=px/dpr,P=vec2(v.x,1.-v.y)*S;float w=S.x,h=S.y,g=e.y,q=g*.70710678,far=length(vec2(h,w*.22)),a=0.,b=0.;vec2 o=floor(vec2(P.x+P.y,P.x-P.y)/(2.*q));
 for(int i=0;i<4;i++){float n=float(i);vec2 k=o+vec2(mod(n,2.),floor(n*.5)),C=vec2(k.x+k.y,k.x-k.y)*q;float d=length(P-C),t=clamp((e.x*1.6-length(vec2(h-C.y,(C.x-w*.5)*.44))/far)/.6,0.,1.),r=t*t*(3.-2.*t)*g*.78,c=max(sin(C.y/h*3.1+abs(C.x-w*.5)/h*.9-e.z),0.),s=c*c*g*.44;a=max(a,step(.12,r)*clamp((r-d)*dpr+.5,0.,1.));b=max(b,step(.18,s)*clamp((s-d)*dpr+.5,0.,1.));}
 if(e.x>=1.)a=1.;b*=e.w;gl_FragColor=vec4(mix(fill1,hot2,clamp((length(P-vec2(w*.5,-3.1*h))/h-3.1)/1.05,0.,1.))*a*(1.-b)+mix(hot2,vec3(1.),.72)*b,a*(1.-b)+b);}`
  /* a weak machine. no graphics chip = weak from the start. any other one is weak when the pictures of a movement keep coming late, and strong again when they do not.
   there everything draws smaller while it moves, nobody sees fine dots then, and sharp the moment it stops. at rest it breathes with two still pictures. a strong machine never notices any of this */
  let weak_ = 0,
    heavy = 0,
    easy = 0,
    back = 0,
    rough = false
  const blurry = new WeakSet()
  /* pictures that were drawn smaller and still have to become sharp */ const weak = () =>
      weak_ > 0 || soft(),
    judge: any = (gap: any, cost: any) => {
      if (SOFT || gap <= 0 || gap > 400 || now() < 2500) return
      const late = gap > 45 || (gap > 26 && cost > 6)
      if (!weak_) {
        heavy = late ? heavy + 1 : Math.max(0, heavy - 0.5)
        if (heavy > 8) {
          weak_ = 1
          heavy = easy = 0
        }
      } else if (back < 2) {
        easy = gap < 20 ? easy + 1 : 0
        if (easy > 90) {
          weak_ = 0
          easy = 0
          back++
        }
      }
    }
  let SOFT: any = null
  const soft: any = () => {
      if (SOFT === null) gpu()
      return !!SOFT
    },
    flat2d = (c: any) => c.getContext("2d", soft() ? { willReadFrequently: true } : undefined)
  let G: any = null,
    dead = 0
  const gpu = () => {
    if (G) return G
    if (dead && performance.now() < dead) return null
    const cv = document.createElement("canvas"),
      want = {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        preserveDrawingBuffer: true,
        powerPreference: "low-power",
      }
    /* first asked for a real graphics chip. without one the processor plays the chip, then everything is kept in plain memory */ let gl: any =
      cv.getContext("webgl", { ...want, failIfMajorPerformanceCaveat: true })
    SOFT = !gl
    if (!gl) gl = cv.getContext("webgl", want)
    else {
      const i = gl.getExtension("WEBGL_debug_renderer_info")
      SOFT = /swiftshader|llvmpipe|softpipe|software|basic render|warp/i.test(
        gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      )
    }
    /* some browsers call a played chip a real one, its name tells */ if (!gl) {
      dead = performance.now() + 3000
      return null
    }
    const sh = (k: any, s: any) => {
      const o = gl.createShader(k)
      gl.shaderSource(o, s)
      gl.compileShader(o)
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost())
        throw Error("Light: " + gl.getShaderInfoLog(o))
      return o
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.getExtension("KHR_parallel_shader_compile")
    // begin: hand the drawing program to the graphics card and do not wait. asking it anything makes the whole page wait, so that happens at the first real use
    const V = sh(gl.VERTEX_SHADER, VS),
      kinds: any = {},
      begun: any = {},
      begin = (k: any, own = false) => {
        const id = own ? k + 50 : k
        if (kinds[id] || begun[id]) return begun[id]
        const P = gl.createProgram(),
          F = gl.createShader(gl.FRAGMENT_SHADER)
        gl.shaderSource(F, typeof k === "string" ? k : k === 8 ? FLOOD : FS(k, own))
        gl.compileShader(F)
        gl.attachShader(P, V)
        gl.attachShader(P, F)
        gl.bindAttribLocation(P, 0, "p")
        gl.linkProgram(P)
        return (begun[id] = { P, F })
      }
    const program = (k: any, own = false) => {
      const id = own ? k + 50 : k
      if (!kinds[id]) {
        const { P, F } = begin(k, own),
          loc: any = {}
        delete begun[id]
        if (!gl.getProgramParameter(P, gl.LINK_STATUS) && !gl.isContextLost())
          throw Error("Light: " + (gl.getShaderInfoLog(F) || gl.getProgramInfoLog(P)))
        const N = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS)
        for (let i = 0; i < N; i++) {
          const n = gl.getActiveUniform(P, i).name
          loc[n] = gl.getUniformLocation(P, n)
        }
        kinds[id] = { P, loc }
      }
      gl.useProgram(kinds[id].P)
      return kinds[id].loc
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const [k, v] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v)
    cv.addEventListener("webglcontextlost", (e) => {
      e.preventDefault()
      G = null
    })
    return (G = { cv, gl, program, begin })
  }
  // a part that will need a light later (a menu, a note) has it prepared while the page rests
  const warm: any = (...list: any) =>
    (window.requestIdleCallback || setTimeout)(() => {
      const k = gpu()
      if (k) {
        for (const [n, own] of list) k.begin(n, own)
        k.gl.flush()
        /* or Firefox only starts at the first question */ if (SOFT)
          for (const [n, own] of list) first(n, own)
      }
    })
  // without a chip the first picture of every drawing program takes 20 to 45 ms. it is drawn once, one dot large, while the page rests
  const firsts = new Set<any>(),
    first = (n: any, own: any) => {
      const id = own ? n + 50 : n
      if (firsts.has(id)) return
      firsts.add(id)
      ;(window.requestIdleCallback || setTimeout)(() => {
        try {
          const k = gpu()
          if (!k) return
          k.program(n, own)
          k.gl.viewport(0, 0, 1, 1)
          k.gl.drawArrays(k.gl.TRIANGLES, 0, 3)
          k.gl.readPixels(0, 0, 1, 1, k.gl.RGBA, k.gl.UNSIGNED_BYTE, new Uint8Array(4))
        } catch (e) {
          /* the real use will say what is wrong */
        }
      })
    }
  // for pieces in their own file: runs their own shader in the shared context. the picture is in the lower left corner of the canvas it gives back
  // Firefox copies the whole hidden canvas for every light, even a tiny one (9 ms each on a big canvas, 0.8 on a small one). there it is cut to the light's own size. elsewhere a copy costs nothing and a new size does, so it only grows
  const GECKO = typeof CSS !== "undefined" && CSS.supports("-moz-appearance", "none"),
    fit: any = (cv: any, W: any, H: any) => {
      if (
        SOFT &&
        cv.width >= W &&
        cv.height >= H &&
        cv.width * cv.height <= Math.max(4 * W * H, 9e4)
      )
        return
      /* without a chip a new size costs too: keep it while it is not far too large */ if (
        GECKO ||
        SOFT
      ) {
        W = Math.ceil(W / 64) * 64
        H = Math.ceil(H / 32) * 32
        if (cv.width !== W || cv.height !== H) {
          cv.width = W
          cv.height = H
        }
      } else if (cv.width < W || cv.height < H) {
        cv.width = Math.max(cv.width, W)
        cv.height = Math.max(cv.height, H)
      }
    }
  // only a drawing program this machine cannot run is given up. any other fault costs one picture of one light, never the whole page
  const hopeless = (e: any) => /^Light: /.test(e.message)
  const feed = (gl: any, loc: any, U: any) => {
    for (const n in U) {
      const v = U[n],
        l = loc[n]
      if (!l) continue
      v.length ? gl["uniform" + v.length + "f"](l, ...v) : gl.uniform1f(l, v)
    }
  }
  const broken = new Set<any>()
  const stamp = (src: any, U: any) => {
    if (broken.has(src)) return null
    try {
      const k = gpu()
      if (!k) return null
      const { cv, gl, program } = k,
        loc: any = program(src),
        [W, H] = U.px
      fit(cv, W, H)
      gl.viewport(0, 0, W, H)
      feed(gl, loc, U)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      return cv
    } catch (e) {
      if (hopeless(e)) broken.add(src)
      console.warn(e)
      return null
    }
  }
  // many lights in one go: drawn side by side on the hidden canvas, copied once onto a tray. every job then knows its place there (x, y)
  let tray: any = null
  const batch: any = (jobs: any) => {
    try {
      const k = gpu()
      if (!k || !jobs.length || jobs.some((j: any) => broken.has(j.src))) return null
      const { cv, gl, program } = k,
        most = Math.max(1024, ...jobs.map((j: any) => j.W))
      let x = 0,
        y = 0,
        row = 0,
        wide = 0
      for (const j of jobs) {
        if (x + j.W > most) {
          x = 0
          y += row
          row = 0
        }
        j.x = x
        j.y = y
        x += j.W
        wide = Math.max(wide, x)
        row = Math.max(row, j.H)
      }
      fit(cv, wide, y + row)
      for (const j of jobs) {
        const loc: any = program(j.src)
        gl.viewport(j.x, cv.height - j.y - j.H, j.W, j.H)
        feed(gl, loc, j.U)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      tray = tray || document.createElement("canvas").getContext("2d")
      const c = tray.canvas
      if (c.width < cv.width || c.height < cv.height) {
        c.width = Math.max(c.width, cv.width)
        c.height = Math.max(c.height, cv.height)
      }
      tray.clearRect(0, 0, cv.width, cv.height)
      tray.drawImage(cv, 0, 0)
      return c
    } catch (e) {
      console.warn(e)
      return null
    }
  }
  const print = (o: any, U: any, line?: any) => {
    try {
      return print_(o, U, line)
    } catch (e) {
      if (hopeless(e)) {
        G = null
        dead = Infinity
      }
      console.warn(e)
      return false
    }
  }
  const print_ = (o: any, U: any, line?: any) => {
    const k = gpu()
    if (!k) return false
    const [w0, h0] = U.px,
      half = rough && U.kind < 8 && U.cell > 5
    if (!half) blurry.delete(o.x.canvas)
    else blurry.add(o.x.canvas)
    if (half)
      U = { ...U, px: [Math.ceil(w0 / 2), Math.ceil(h0 / 2)], cell: U.cell / 2, dpr: U.dpr / 2 }
    const { cv, gl, program } = k,
      loc: any = program(U.kind, U.kind === 6 && U.e[0] > 1.5),
      [W, H] = U.px
    fit(cv, W, H)
    gl.viewport(0, 0, W, H)
    feed(gl, loc, U)
    if (line) {
      const four = U.kind === 6,
        f = four ? gl.RGBA : gl.LUMINANCE,
        q = four ? gl.NEAREST : gl.LINEAR
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        f,
        line.length / (four ? 4 : 1),
        1,
        0,
        f,
        gl.UNSIGNED_BYTE,
        line,
      )
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, q)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, q)
    }
    if (U.map) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.LUMINANCE,
        U.map.w,
        U.map.h,
        0,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        U.map.d,
      )
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    o.x.globalCompositeOperation = "copy"
    o.x.drawImage(cv, 0, cv.height - H, W, H, 0, 0, half ? W * 2 : W, half ? H * 2 : H)
    return true
  }

  /* ---------- time: one clock for every light, only while it is on screen ---------- */
  // a page that turns bright or dark says it in one of these places. every light looks again then, and about once a second
  const pages = new Set<any>(),
    turns = new Set<any>(),
    known: any = new WeakMap(),
    retone = () => {
      for (const p of pages) p.eye()
    },
    again = () => {
      retone()
      for (const a of all) if (a.eye) a.eye()
      for (const f of turns) f()
    },
    whole = (n: any) => n === document.body || n === document.documentElement,
    SEE = {
      attributes: true,
      attributeFilter: ["class", "style", "dir", "data-theme", "data-mode"],
    }
  let eyes: any = null
  // the page may turn white as a whole, or only one box around the part. a style that moves every moment is only listened to when it changes the color
  const watch: any = (el: any) => {
    if (!eyes) {
      addEventListener("transitionend", (e) => {
        if (e.propertyName === "background-color" && (whole(e.target) || known.has(e.target)))
          again()
      })
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change", again)
      eyes = new MutationObserver((list) => {
        let hit = false
        for (const m of list) {
          const there: any = m.target
          if (m.attributeName !== "style" || whole(there)) hit = true
          else {
            const v = getComputedStyle(there).backgroundColor
            if (known.get(there) !== v) {
              known.set(there, v)
              hit = true
            }
          }
        }
        if (hit) again()
      })
      for (const n of [document.documentElement, document.body]) if (n) eyes.observe(n, SEE)
    }
    for (let n = el && el.parentElement; n && !whole(n) && !known.has(n); n = n.parentElement) {
      known.set(n, "")
      eyes.observe(n, SEE)
    }
  }
  const all = new Set<any>()
  let before_ = 0,
    looked = 0,
    raf = 0,
    slow = 0,
    prev = 0,
    tired = false,
    rest: any = 0,
    now = () => performance.now()
  const tick = () => {
    const n = now()
    raf = 0
    slow = n - prev > 110 ? slow + 1 : Math.max(0, slow - 1)
    prev = n
    if (slow > 12 && !tired) {
      tired = true
      slow = 0
      clearTimeout(rest)
      rest = setTimeout(() => {
        tired = false
        wake()
      }, 8000)
    }
    let more = false
    const gap = n - before_
    before_ = n
    const look = n - looked > 400
    if (look) looked = n
    for (const a of all) {
      if (a.seen || look) a.place()
      if (a.seen) {
        calm = hush(a)
        rough = weak()
        if (a.step(n)) more = true
      }
    }
    calm = STILL
    rough = false
    judge(gap, now() - n)
    if (more) raf = requestAnimationFrame(tick)
    else before_ = 0
  } // a machine that cannot keep up gets a still light for a while, hovers stay quick
  const wake = () => {
    if (!raf) {
      prev = now()
      raf = requestAnimationFrame(tick)
    }
  }
  if (typeof MutationObserver !== "undefined")
    new MutationObserver(() => {
      for (const a of all) {
        const was = a.hush
        a.hush = undefined
        if (hush(a) !== was) {
          if (a.up) stir(a)
          a.dirty = true
          if (a.set) a.set({})
        }
      }
      wake()
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-light-motion"],
    })
  // one breath is 5.8 s: in for 2.3, out for 3.1, a short rest
  const breath = (t: any) => {
    const p = (t % 5.8) / 5.8
    return smooth(p < 0.4 ? p / 0.4 : p < 0.94 ? 1 - (p - 0.4) / 0.54 : 0)
  }
  // at rest a light is not drawn at all: it is two still pictures, breath out and breath in, and only the upper one's opacity changes, ten small steps a second (less than one shade of color each, the eye sees no steps). one timer for every light on the page
  const beats = new Map()
  let beat = 0,
    beatN = 0
  const thump = () => {
    const t = now() / 1000
    for (const [a, k] of beats) {
      const b = breath(t * k)
      a.up.style.opacity = b.toFixed(3)
      if (a.both) a.cv.style.opacity = (1 - b).toFixed(3)
    }
    if (++beatN % 12 === 0) {
      retone()
      for (const a of all) if (a.seen && a.still) a.place()
    }
  }
  const hearts = () => {
    const on: any = beats.size > 0 && !document.hidden
    if (on && !beat) beat = window.setInterval(thump, 100)
    else if (!on && beat) {
      clearInterval(beat)
      beat = 0
    }
  }
  document.addEventListener("visibilitychange", () => {
    hearts()
    if (beat) thump()
  })
  const rest_ = (a: any, k: any) => {
      a.still = true
      beats.set(a, k)
      const b = breath((now() / 1000) * k)
      a.up.style.opacity = b.toFixed(3)
      if (a.both) a.cv.style.opacity = (1 - b).toFixed(3)
      hearts()
    },
    stir = (a: any) => {
      if (!a.still) return
      a.still = false
      beats.delete(a)
      a.up.style.opacity = "0"
      if (a.both) a.cv.style.opacity = ""
      hearts()
    }
  // an app that writes new words into its button wipes everything inside. the light comes back before anybody sees it. returns: stop
  const stay = (el: any, ...light: any) => {
    const mo = new MutationObserver(() => {
      if (light[0].parentNode !== el) el.prepend(...light)
    })
    mo.observe(el, { childList: true })
    return () => {
      mo.disconnect()
      light.forEach((n: any) => n.remove())
    }
  }
  // the two pictures add up. they do it in a layer of their own, or they would add up with the ground of the element too: on a white menu the light would wash out
  const layer = (el: any) => {
    const n = document.createElement("light-two")
    /* a tag of its own: an app that styles every span or div inside its card must not move it */ n.className =
      "light-two"
    n.setAttribute("aria-hidden", "true")
    el.prepend(n)
    return Object.assign(n, { gone: stay(el, n) })
  }
  const twin = (cv: any) => {
      const c = document.createElement("canvas")
      c.className = "light-cv light-up"
      c.setAttribute("aria-hidden", "true")
      c.style.opacity = "0"
      cv.after(c)
      return c
    },
    copySize = (cv: any, up: any) => {
      const o = up.style.opacity
      up.style.cssText = cv.style.cssText
      up.style.opacity = o
    }
  const mouse = { x: -1e4, y: -1e4, on: false }
  addEventListener(
    "pointermove",
    (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.on = true
      for (const a of all) if (a.o.motion === "follow") return wake()
    },
    { passive: true },
  )
  document.addEventListener("pointerleave", () => {
    mouse.on = false
    wake()
  })
  // says on the element itself if it lies on a black or on a white page: data-ground. plain css does the rest. from: look at the page around this one instead
  const tone = (el: any, from = el, said: any) => {
    let first = true
    const p = {
      eye() {
        const w = bright(ground(from)) ? "white" : "black"
        if (el.dataset.ground !== w) {
          el.dataset.ground = w
          if (said && !first) said(w === "white")
        }
        first = false
      },
      get white() {
        return el.dataset.ground === "white"
      },
      stop() {
        pages.delete(p)
        delete el.dataset.ground
      },
    }
    pages.add(p)
    watch(from)
    p.eye()
    return p
  }
  // what a background really is. browsers say most colors as rgb, but oklch, lab and mixed ones in their own way. null = the page behind it is seen
  const said = new Map(),
    solid: any = (v: any) => {
      let c = said.get(v)
      if (c !== undefined) return c
      if (/^rgb/.test(v)) {
        const m = v.match(/[\d.]+/g)
        c = m.length < 4 || +m[3] > 0.98 ? m.slice(0, 3).map((n: any) => +n / 255) : null
      } else {
        c = exact(v)
        if (probe.getImageData(0, 0, 1, 1).data[3] < 250) c = null
      }
      if (said.size > 200) said.clear()
      said.set(v, c)
      return c
    }
  const ground = (el: any) => {
    for (let e = el; e; e = e.parentElement) {
      const c = solid(getComputedStyle(e).backgroundColor)
      if (c) return c
    }
    return [1, 1, 1]
  }

  const KIND: any = { button: 0, aura: 1, field: 2 },
    ROOM = { button: [2.6, 0.5, 3.4], aura: [0, 0, 0], field: [0, 0, 0] }
  const NEAR = { rootMargin: "96px" } // a part is drawn a little before it scrolls into view. a page that turned while it was away is never seen turning late
  function make_(name: any, el: any, opt: any) {
    const o = Object.assign(
        {
          color: "ice",
          rest: "silver",
          motion: "breathe",
          speed: 1,
          dot: 3.2,
          hover: name !== "field",
          amount: name === "button" ? 0.85 : 0.72,
          focus: name === "button" ? 0.75 : 0.62,
          grain: name === "button" ? 0.09 : 0.1,
          ground: null,
          reach: 300,
          idle: 1,
        },
        opt,
      ),
      kind = KIND[name]
    const cv = document.createElement("canvas"),
      x = flat2d(cv)
    cv.className = "light-cv"
    cv.setAttribute("aria-hidden", "true")
    el.classList.add("light", "light-" + name)
    el.prepend(cv)
    const up = twin(cv),
      ux = flat2d(up)
    let fill: any = null,
      fx: any
    if (kind === 0) {
      fill = document.createElement("canvas")
      fill.className = "light-fill"
      fill.setAttribute("aria-hidden", "true")
      fx = flat2d(fill)
      up.after(fill)
    }
    const gone = stay(el, cv, up, ...(fill ? [fill] : []))
    const page = () =>
      o.ground ? o.ground.fill || exact(o.ground) : ground(el.parentElement || el)
    let g0 = page()
    const base = () => suit(o.hover ? o.rest : o.color, g0)
    let A = base(),
      B = suit(o.color, g0),
      A0 = A,
      B0 = B,
      A1 = A,
      B1 = B,
      ct = 1,
      w = 0,
      h = 0,
      rad = 0,
      box = [0, 0, 1, 1],
      dpr = 1,
      T = (now() / 1000) * o.speed,
      last = 0,
      p = 0,
      goal = 0,
      over = false,
      foc = false,
      held = false,
      str = 1,
      mv = motions.indexOf(o.motion),
      near = 0,
      lean = 0,
      mx = 0,
      my = 0,
      drawn = 0,
      dirty = true,
      eyed = now(),
      t0 = 0
    const self: any = { el, o, seen: false, still: false, cv, up }
    let left0 = 0,
      was = ""
    self.place = () => {
      if (Math.abs(el.getBoundingClientRect().left + scrollX - left0) > 0.5) size()
      if (now() - eyed > 1000) self.eye()
    }
    self.eye = () => {
      eyed = now()
      const g = page()
      if (g.join() !== g0.join()) self.set({ regound: true })
    } // the page turned bright or dark
    // moved without changing size, for example to the next line: its room at the page edge changed too
    const rouse = () => {
      if (self.still) {
        stir(self)
        T = (now() / 1000) * o.speed
        dirty = true
      }
    }
    const size = () => {
      const r = el.getBoundingClientRect()
      left0 = r.left + scrollX
      w = el.offsetWidth
      h = el.offsetHeight
      if (!w || !h) return
      rad = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2)
      dpr = Math.min(devicePixelRatio || 1, 2)
      const page = document.documentElement.clientWidth,
        reach = kind === 0 ? h * ROOM.button[0] : kind === 1 ? o.reach : 0,
        rise = kind === 0 ? h * 0.5 : kind === 1 ? o.reach * 0.57 : 0,
        down = kind === 0 ? h * ROOM.button[2] : kind === 1 ? o.reach * 2.07 : 0
      const l = kind === 2 ? 0 : Math.min(reach, Math.max(0, r.left + scrollX)),
        R = kind === 2 ? 0 : Math.min(reach, Math.max(0, page - r.right - scrollX)) // never wider than the page, so it adds no sideways scroll
      const cw = w + l + R,
        ch = h + rise + down,
        now_ = [w, h, l, R, rise, down, dpr, rad].join()
      if (now_ === was) return
      was = now_
      rouse()
      cv.style.cssText = `left:${-l - el.clientLeft}px;top:${-rise - el.clientTop}px;width:${cw}px;height:${ch}px`
      const Wd = Math.round(cw * dpr),
        Hd = Math.round(ch * dpr)
      if (cv.width !== Wd || cv.height !== Hd) {
        cv.width = Wd
        cv.height = Hd
      }
      copySize(cv, up)
      box = [l, rise, w, h]
      if (fill) {
        const k = Math.min(3, devicePixelRatio || 1)
        fill.width = Math.round(w * k)
        fill.height = Math.round(h * k)
        el.style.setProperty("--lh", h + "px")
        el.style.setProperty("--lr", Math.max(8, rad) + "px")
      }
      dirty = true
      paint()
      wake()
    }
    let lined = ""
    const inks = () => {
        if (kind === 0) el.style.setProperty("--l-word", bright(g0) ? "#0c0e12" : "#f4f5f6")
        el.style.setProperty("--l-top", css(A.fill))
        el.style.setProperty("--l-low", css(A.hot))
        el.style.setProperty("--l-rim", css(rimOf(A)))
        ink()
        edge()
      },
      edge = () => {
        if (kind === 1) {
          const l = bright(g0) ? css(mix(rimOf(A), rimOf(B), smooth(p))) : "initial"
          if (l !== lined) el.style.setProperty("--l-line", (lined = l))
        }
        if (A.rim || B.rim) el.style.setProperty("--l-rim", css(mix(rimOf(A), rimOf(B), smooth(p))))
      },
      ink = () => el.style.setProperty("--l-ink", (p > 0.45 ? B : A).ink || "#050505")
    const cellOf = () => Math.SQRT2 * Math.max(2, Math.round((o.dot * dpr) / Math.SQRT2)) // whole screen pixels, so dots stay sharp
    function paint(force = -1) {
      if (!w) return
      const to = force === 1 ? { cv: up, x: ux } : { cv, x }
      if (force === 1 && (up.width !== cv.width || up.height !== cv.height)) {
        up.width = cv.width
        up.height = cv.height
      }
      const e = smooth(p),
        C = blend(A, B, e),
        still = o.motion === "still" || calm,
        cell = cellOf()
      const ok = print(to, {
        px: [cv.width, cv.height],
        ptr: [mx, my],
        box,
        cell,
        dpr,
        amount: o.amount,
        focus: o.focus,
        grain: o.grain,
        kind,
        ra: rad,
        len: o.reach,
        b:
          force >= 0
            ? force
            : o.motion === "breathe" || o.motion === "follow"
              ? still
                ? 0.6
                : breath(T)
              : 0.6,
        ice: still || o.motion !== "breathe" ? 0 : e,
        ph: T * 3.4,
        move: mv,
        str: still ? 0 : str,
        t: T,
        lean,
        near,
        g: g0,
        deep: C.deep,
        hot: C.hot,
      })
      if (o.idle < 1) cv.style.opacity = (o.idle + (1 - o.idle) * e).toFixed(3) // quiet until it is needed
      el.classList.toggle("light-none", !ok)
      el.toggleAttribute("data-flat", !ok)
      if (kind === 1) edge()
      if (kind === 0) {
        el.style.setProperty("--on", e.toFixed(3))
        edge()
        flood()
      }
      dirty = false
    }
    // the button fills with dots from below, and small bright dots keep travelling through it
    let wet = false
    function flood() {
      if (p <= 0) {
        if (wet) fx.clearRect(0, 0, fill.width, fill.height)
        wet = false
        return
      }
      wet = true
      const k: any = fill.width / w
      if (
        print(
          { cv: fill, x: fx },
          {
            kind: 8,
            px: [fill.width, fill.height],
            dpr: k,
            e: [
              p,
              Math.max(3, o.dot * 1.25),
              (T - t0) * 3.4,
              o.motion === "still" ? 0 : (B.ink ? 0.2 : 0.62) * clamp((p - 0.35) / 0.65, 0, 1),
            ],
            fill1: B.fill,
            hot2: B.hot,
          },
        )
      )
        return
      const g: any = fx.createLinearGradient(0, 0, 0, fill.height)
      g.addColorStop(0, css(B.fill))
      g.addColorStop(1, css(B.hot))
      fx.globalCompositeOperation = "copy"
      fx.globalAlpha = p
      fx.fillStyle = g
      fx.fillRect(0, 0, fill.width, fill.height)
      fx.globalAlpha = 1
    }
    self.step = (n: any) => {
      const dt = clamp((n - last) / 1000, 0, 0.16)
      last = n
      const alive = !calm && !tired && o.motion !== "still" && !idle_()
      if (alive) T += dt * o.speed
      const ms = kind === 0 ? 0.42 : 0.5
      const p0 = p
      p = clamp(p + (goal ? dt / ms : -dt / (ms * 0.8)), 0, 1)
      if (calm) p = goal
      if (kind === 0) {
        el.classList.toggle("is-lit", p > 0.45)
        el.toggleAttribute("data-lit", p > 0.45)
        if (p0 > 0.45 !== p > 0.45) ink()
      }
      if (!p0 && p) t0 = T
      if (ct < 1) {
        ct = Math.min(1, ct + dt / 0.35)
        const e = smooth(ct)
        A = blend(A0, A1, e)
        B = blend(B0, B1, e)
        if (kind === 0) inks()
        dirty = true
      }
      const want = motions.indexOf(o.motion)
      if (mv !== want) {
        str = Math.max(0, str - dt / 0.16)
        if (str <= 0) mv = want
        dirty = true
      } else if (str < 1) {
        str = Math.min(1, str + dt / 0.45)
        dirty = true
      }
      const f = o.motion === "follow" && alive,
        fl = o.motion === "flow" && alive
      if (f || fl || near > 0.004 || Math.abs(lean) > 0.004) {
        const r = cv.getBoundingClientRect(),
          X = mouse.x - r.left,
          Y = mouse.y - r.top,
          k = 1 - Math.exp(-dt * 7),
          close =
            f && mouse.on
              ? 1 -
                smooth(
                  Math.hypot(Math.max(0, -X, X - r.width), Math.max(0, -Y, Y - r.height)) / 260,
                )
              : 0
        if (near < 0.01) {
          mx = X
          my = Y
        }
        mx += (X - mx) * k
        my += (Y - my) * k
        near += (close - near) * k
        lean +=
          ((fl
            ? 0.5 * Math.sin(T * 0.9 - 0.35)
            : close * clamp((X - box[0] - w / 2) / Math.max(w, 260), -1, 1)) -
            lean) *
          k
        dirty = true
      }
      const busy = p !== p0 || ct < 1 || str < 1 || mv !== want
      if (
        alive &&
        !busy &&
        (o.motion === "breathe" || o.motion === "follow") &&
        !p &&
        !goal &&
        near <= 0.004 &&
        Math.abs(lean) <= 0.004 &&
        (o.idle >= 1 || !o.idle)
      ) {
        if (!o.idle) {
          if (dirty) paint(0)
          return false
        }
        if (!self.still || dirty) {
          rough = false
          paint(1)
          paint(0)
          if (el.classList.contains("light-none")) return false
          rest_(self, o.speed)
        }
        return false
      }
      rouse()
      if (busy || dirty || (alive && (n - drawn > 30 || (p > 0 && kind !== 1) || f))) {
        drawn = n
        paint()
      }
      const more = busy || alive || near > 0.004
      if (!more && blurry.has(cv)) {
        rough = false
        paint()
      }
      return more
    }
    const idle_ = () => kind === 0 && (el.disabled || el.getAttribute("aria-disabled") === "true") // switched off: it does not breathe
    const to = () => {
      const v =
        (over || foc || held) && el.getAttribute("aria-disabled") !== "true" && !el.disabled ? 1 : 0
      if (v !== goal) {
        goal = v
        last = now()
        wake()
      }
    }
    const on: any = {
      pointerenter: (e: any) => {
        over = e.pointerType !== "touch"
        to()
      },
      pointerleave: () => {
        over = false
        to()
      },
      pointerdown: (e: any) => {
        if (e.pointerType === "touch") {
          over = true
          to()
        }
      },
      pointerup: (e: any) => {
        if (e.pointerType === "touch") {
          over = false
          to()
        }
      },
      pointercancel: () => {
        over = false
        to()
      },
      focus: () => {
        foc = el.matches(":focus-visible")
        to()
      },
      blur: () => {
        foc = false
        to()
      },
    }
    if (o.hover) for (const k in on) el.addEventListener(k, on[k])
    const mo =
      kind === 0
        ? new MutationObserver(() => {
            to()
            last = now()
            dirty = true
            wake()
          })
        : null
    if (mo) mo.observe(el, { attributes: true, attributeFilter: ["disabled", "aria-disabled"] }) // an app often switches a button off while the mouse is still on it
    const see = new IntersectionObserver((e) => {
      self.seen = e[e.length - 1].isIntersecting
      if (self.seen) {
        last = now()
        wake()
      } else rouse()
    }, NEAR)
    see.observe(cv)
    const ro = new ResizeObserver(size)
    ro.observe(el)
    if (el.parentElement) ro.observe(el.parentElement)
    addEventListener("resize", size)
    self.set = (n: any) => {
      calm = hush(self)
      Object.assign(o, n)
      if ("ground" in n || n.regound) {
        g0 = page()
        eyed = now()
      }
      if ("color" in n || "rest" in n || "ground" in n || n.regound) {
        A0 = A
        B0 = B
        A1 = base()
        B1 = suit(o.color, g0)
        ct = 0
      }
      dirty = true
      last = now()
      if ((calm || n.regound) && ct < 1) {
        ct = 1
        A = A1
        B = B1
        inks()
        if (calm) paint()
      }
      wake()
      return self
    }
    self.hold = (v: any) => {
      held = !!v
      to()
      return self
    }
    self.destroy = () => {
      all.delete(self)
      see.disconnect()
      if (mo) mo.disconnect()
      ro.disconnect()
      removeEventListener("resize", size)
      for (const k in on) el.removeEventListener(k, on[k])
      stir(self)
      gone()
      el.classList.remove("light", "light-" + name, "is-lit", "light-none")
      for (const k of ["data-lit", "data-flat"]) el.removeAttribute(k)
      for (const k of [
        "--l-top",
        "--l-low",
        "--l-word",
        "--l-rim",
        "--l-ink",
        "--l-line",
        "--on",
        "--lh",
        "--lr",
      ])
        el.style.removeProperty(k)
    }
    all.add(self)
    watch(el)
    inks()
    size()
    if (document.fonts) document.fonts.ready.then(size)
    if (kind === 0 && o.hover) warm([8])
    return self
  }
  // how much larger it is on screen than in its own numbers: a zoomed page, or a window that opens with a scale. what is measured on screen is divided by it
  const zoomed = (el: any, r: any) => {
    const z = el.offsetWidth ? r.width / el.offsetWidth : 1
    return Math.abs(z - 1) < 0.01 || !z ? 1 : z
  }

  /* ---------- bars and loading: things that are light ---------- */
  function part(name: any, kind: any, el: any, opt: any, need: any, run: any) {
    // the shared half: a canvas behind the content, sized with it
    const o = Object.assign({ color: "ice", speed: 1, dot: 3.2 }, opt),
      cv = document.createElement("canvas"),
      x = flat2d(cv)
    cv.className = "light-cv"
    cv.setAttribute("aria-hidden", "true")
    el.classList.add("light", "light-" + name)
    const two = layer(el)
    two.append(cv)
    const up = twin(cv),
      ux = flat2d(up)
    up.style.mixBlendMode = "plus-lighter"
    let w = 0,
      h = 0,
      left0 = 0,
      last = 0,
      was = "",
      ct = 1,
      g0 = ground(el),
      eyed = now(),
      A = suit(o.color, g0),
      A0 = A,
      A1 = A
    const self: any = {
      el,
      o,
      seen: false,
      w: 0,
      h: 0,
      box: [0, 0, 1, 1],
      rad: 0,
      dpr: 1,
      cv,
      x,
      dirty: true,
      ink: () => A,
      silver: () => suit("silver", g0),
      still: false,
      both: true,
      up,
    }
    const size = () => {
      const r = el.getBoundingClientRect()
      left0 = r.left + scrollX
      w = self.w = el.offsetWidth
      h = self.h = el.offsetHeight
      if (!w || !h) return
      const cs = getComputedStyle(el),
        flip = kind === 7 && cs.direction === "rtl"
      self.rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, h / 2, w / 2)
      if (flip !== !!self.flip) {
        self.flip = flip
        two.style.transform = flip ? "scaleX(-1)" : ""
        el.style.setProperty("--l-way", flip ? "270deg" : "90deg")
        was = ""
      }
      /* right to left the drawing is mirrored, the words are not */ const room = need(o),
        rise = Math.min(room, 12),
        d = (self.dpr = Math.min(devicePixelRatio || 1, 3)),
        le = Math.min(room, Math.max(0, r.left + scrollX)),
        ri = Math.min(room, Math.max(0, document.documentElement.clientWidth - r.right - scrollX)),
        l = flip ? ri : le,
        R = flip ? le : ri,
        cw = w + l + R,
        ch = h + rise + room,
        now_ = [w, h, l, R, room, d, self.rad].join()
      if (now_ === was) return
      was = now_
      stir(self)
      cv.style.cssText = `left:${-l - el.clientLeft}px;top:${-rise - el.clientTop}px;width:${cw}px;height:${ch}px`
      const W = Math.round(cw * d),
        H = Math.round(ch * d)
      if (cv.width !== W || cv.height !== H) {
        cv.width = W
        cv.height = H
      }
      copySize(cv, up)
      up.style.mixBlendMode = "plus-lighter"
      self.box = [l, rise, w, h]
      self.dirty = true
      wake()
    }
    self.fit = size
    self.print = (U: any, line?: any, ink?: any, high = false, low = 0) => {
      if (high && (up.width !== cv.width || up.height !== cv.height)) {
        up.width = cv.width
        up.height = cv.height
      }
      const c = ink || A,
        ok = print(
          high ? { cv: up, x: ux } : { cv, x },
          Object.assign(
            {
              px: [
                cv.width,
                low
                  ? Math.min(cv.height, Math.round((self.box[1] + h + low) * self.dpr))
                  : cv.height,
              ],
              ptr: [0, 0],
              box: self.box,
              cell: Math.SQRT2 * Math.max(2, Math.round((o.dot * self.dpr) / Math.SQRT2)),
              dpr: self.dpr,
              amount: 0.8,
              focus: 0.6,
              grain: 0.08,
              kind,
              ra: self.rad,
              len: 300,
              b: 1,
              ice: 0,
              ph: 0,
              move: 0,
              str: 0,
              t: 0,
              lean: 0,
              near: 0,
              e: [0, 0, 0, 0],
              g: [0, 0, 0],
              deep: c.deep,
              hot: c.hot,
              edge: c.rim || white,
              edge1: self.silver().rim || white,
              line1: self.silver().rim || white,
              line2: (bright(g0) && c.rim) || c.hot,
            },
            U,
          ),
          line,
        )
      self.flat = !ok
      if (!ok && !high) flat(U, c, line)
    }
    self.calmDown = (at: any, k: any) => {
      if (!self.still || self.dirty) {
        rough = false
        at(1, true)
        at(0, false)
        if (!self.flat) rest_(self, k)
      }
    }
    // no graphics support: the same shapes, plain, so nothing is ever missing
    const flat = (U: any, c: any, line?: any) => {
      const [l, t, w, h] = U.box || self.box,
        d = self.dpr,
        slab = (X: any, Y: any, W: any, H: any, r: any, k: any) => {
          const g = x.createLinearGradient(0, Y, 0, Y + H)
          g.addColorStop(0, css(k.fill))
          g.addColorStop(1, css(k.hot))
          x.fillStyle = g
          x.beginPath()
          x.roundRect(X, Y, W, H, r)
          x.fill()
        }
      x.setTransform(d, 0, 0, d, 0, 0)
      x.globalCompositeOperation = "source-over"
      x.clearRect(0, 0, cv.width, cv.height)
      if (kind === 9) {
        x.setTransform(1, 0, 0, 1, 0, 0)
        return
      }
      if (kind === 6) {
        const n = U.e[0],
          gap = U.e[1],
          p = (w + gap) / n
        for (let i = 0; i < n; i++) {
          const top = (line[i * 4] * 256 + line[i * 4 + 1]) / 65535
          slab(
            l + i * p,
            t + h * top,
            p - gap,
            h * (1 - top),
            U.ra,
            line[i * 4 + 2] > 190 ? c : self.silver(),
          )
        }
      } else if (U.e[0] > 0) {
        x.save()
        x.beginPath()
        x.roundRect(l, t, w, h, self.rad)
        x.clip()
        slab(l, t, w * U.e[0], h, 0, c)
        x.restore()
      }
      x.setTransform(1, 0, 0, 1, 0, 0)
    }
    self.step = (n: any) => {
      const dt = clamp((n - last) / 1000, 0, 0.16)
      last = n
      if (!w) return false
      if (ct < 1) {
        ct = Math.min(1, ct + dt / 0.35)
        A = blend(A0, A1, smooth(ct))
        self.dirty = true
      }
      let more = run(self, dt, n)
      if (!more && ct >= 1 && blurry.has(cv) && !self.still) {
        rough = false
        self.dirty = true
        more = run(self, 0, n)
      }
      self.dirty = false
      return more || ct < 1
    }
    self.set = (v: any) => {
      Object.assign(o, v)
      if (v.regound) {
        g0 = ground(el)
        eyed = now()
      }
      if ("color" in v || v.regound) {
        A0 = A
        A1 = suit(o.color, g0)
        ct = 0
        words()
        if (v.regound) {
          ct = 1
          A = A1
        } /* the page turned: turn with it, at once. fading every light through a dozen pictures is what made the switch slow */
      }
      self.dirty = true
      last = now()
      wake()
      return self
    }
    self.go = () => {
      last = now()
      wake()
    }
    self.place = () => {
      if (Math.abs(el.getBoundingClientRect().left + scrollX - left0) > 0.5) size()
      if (now() - eyed > 1000) self.eye()
    }
    self.eye = () => {
      eyed = now()
      if (ground(el).join() !== g0.join()) {
        self.set({ regound: true })
        retone()
      }
    }
    const words = () => {
      const w = bright(g0)
      self.white = w
      el.style.setProperty("--l-ink", A1.ink || "#050505")
      el.style.setProperty("--l-ink-rest", self.silver().ink || "#050505")
      el.style.setProperty("--l-word", w ? "#0c0e12" : "#f4f5f6")
      el.style.setProperty("--l-line", w ? "rgb(12 14 18/.16)" : "rgb(255 255 255/.34)")
      el.style.setProperty("--l-pin", w ? "#0c0e12" : "#fff")
      if (kind === 9) {
        const f = A1.fill
        el.style.setProperty(
          "--l-icon",
          css(
            w ? (A1.ink ? f : toward(f, color(o.color).deep, (x: any) => lum(x) <= 0.3)) : A1.hot,
          ),
        )
      }
    }
    words()
    const see = new IntersectionObserver((e) => {
        self.seen = e[e.length - 1].isIntersecting
        if (self.seen) self.go()
        else {
          stir(self)
          self.dirty = true
        }
      }, NEAR),
      ro = new ResizeObserver(size)
    see.observe(cv)
    ro.observe(el)
    if (el.parentElement) ro.observe(el.parentElement)
    addEventListener("resize", size)
    self.off = []
    self.destroy = () => {
      all.delete(self)
      see.disconnect()
      ro.disconnect()
      removeEventListener("resize", size)
      self.off.forEach((f: any) => f())
      stir(self)
      two.gone()
      el.classList.remove("light", "light-" + name, "is-done")
      el.removeAttribute("data-done")
      for (const k of ["--l-ink", "--l-ink-rest", "--l-word", "--l-line", "--l-pin", "--l-icon"])
        el.style.removeProperty(k)
    }
    all.add(self)
    watch(el)
    warm([kind, kind === 6 && (o.values || []).length > 1])
    /* prepared while the page rests, so scrolling to it does not wait */ size()
    return self
  }
  // glide: one light that moves to what is chosen. at: an element inside, or [x, y, width, height], or null for nothing. its front edge runs ahead and its back edge follows, like a wave. from: [x] where it starts
  function glide(el: any, opt: any) {
    let P: any = null,
      T: any = null,
      inked = false,
      empty = true,
      sw = 1
    const me: any = part(
      "glide",
      6,
      el,
      Object.assign(
        { at: null, solid: 60, pour: 40, radius: 12, room: null, rate: 17, from: null },
        opt,
      ),
      (o: any) => (o.room === null ? Math.ceil(o.pour * 2.6) + 6 : o.room),
      (s: any, dt: any, n: any) => {
        const o = s.o
        if (s.dirty) {
          let t = o.at
          if (t && t.getBoundingClientRect) {
            const a = t.getBoundingClientRect(),
              b = el.getBoundingClientRect(),
              z = zoomed(el, b)
            t = [(a.left - b.left) / z, (a.top - b.top) / z, a.width / z, a.height / z]
          }
          if (t) {
            T = [t[0], t[1], t[0] + t[2], t[1] + t[3]]
            if (o.at === el) P = T.slice()
            if (!P) {
              const f = o.from
              P = f ? [f[0], T[1], f[0], T[3]] : T.slice()
            }
          } else if (P) {
            const c = (P[0] + P[2]) / 2
            if (o.cut) P = [c, P[1], c, P[3]]
            T = [c, P[1], c, P[3]]
          }
        }
        if (!P || !T) return false
        let busy = false
        const wish = o.swell ?? 1
        if (calm || Math.abs(wish - sw) < 0.01) sw = wish
        else {
          sw += (wish - sw) * (1 - Math.exp(-dt * 16))
          busy = true
        }
        const to = T,
          from = P
        P = from.map((v: any, i: any) => {
          const e = to[i] - v,
            j = i % 2,
            ahead = to[j] + to[j + 2] - from[j] - from[j + 2] > 0 === i > 1
          if (Math.abs(e) < 0.25 || calm) return to[i]
          busy = true
          return v + e * (1 - Math.exp(-dt * o.rate * (ahead ? 1 : 0.55)))
        })
        const w = P[2] - P[0],
          h = P[3] - P[1]
        if (w < 1.5 && !o.at) {
          if (!empty) {
            stir(s)
            s.x.clearRect(0, 0, s.cv.width, s.cv.height)
            empty = true
          }
          P = null
          inked = false
          return false
        }
        empty = false
        const c = s.ink(),
          z = s.silver(),
          at: any = (b: any, high: any) =>
            s.print(
              {
                box: [s.box[0] + P[0], s.box[1] + P[1], Math.max(w, 1), h],
                ra: Math.min(o.radius ?? s.rad, h / 2, w / 2),
                lean: o.lean || 0,
                near: s.white ? 1 : 0,
                e: [1, 0, o.solid, o.pour * sw * (calm ? 1 : 0.88 + 0.24 * b)],
                deep: z.deep,
                hot: z.hot,
                deep2: c.deep,
                hot2: c.hot,
                fill1: z.fill,
                fill2: c.fill,
              },
              FULL,
              null,
              high,
            )
        if (!calm && !busy && inked) {
          s.calmDown(at, 1)
          return false
        }
        inked = !busy
        if (s.still) stir(s)
        at(calm ? 0.6 : breath(n / 1000), false)
        return !calm
      },
    )
    return me
  }
  // small: the button for tight places. it has the shape of the chosen tab: a solid top, sides that lean out, a short light. waits in silver, turns its color under the mouse and by keyboard
  // hover: false = always in color. quiet (or data-quiet) = only words, until you point at it: then the whole shape fades in and its light flows out
  function small(el: any, opt: any) {
    const o = Object.assign(
      {
        color: "ice",
        rest: "silver",
        hover: true,
        quiet: el.hasAttribute("data-quiet"),
        solid: 30,
        pour: 11,
        lean: 4,
        dot: 2.8,
      },
      opt,
    )
    let over = false,
      foc = false,
      down = false,
      held = false,
      bye: any = 0
    el.classList.add("light-small")
    const lit = () => !el.disabled && (!o.hover || held || over || foc),
      looks = () => {
        const l = lit()
        el.toggleAttribute("data-quiet", !!o.quiet)
        el.toggleAttribute("data-lit", l)
        return {
          at: l || !o.quiet ? el : null,
          cut: true,
          color: l || o.quiet ? o.color : o.rest,
          solid: o.solid,
          pour: o.pour,
          lean: o.lean,
          dot: o.dot,
          swell: el.disabled || (o.quiet && !l) ? 0.3 : down ? 0.5 : over || foc ? 1.35 : 1,
        }
      }
    const me = glide(el, { radius: null, room: Math.ceil(o.pour * 3.7) + 6, rate: 20, ...looks() }),
      to = () => {
        const n = looks()
        if (n.color === me.o.color) delete n.color
        clearTimeout(bye)
        if (!n.at && me.o.at) {
          n.at = el
          bye = setTimeout(() => me.set({ at: null }), 260)
        }
        me.set(n)
      } // a quiet button fades first (css), then its drawing is put away
    const on: any = {
        pointerenter: (e: any) => {
          over = e.pointerType !== "touch"
          to()
        },
        pointerleave: () => {
          over = down = false
          to()
        },
        pointerdown: () => {
          down = true
          to()
        },
        pointerup: () => {
          down = false
          to()
        },
        pointercancel: () => {
          over = down = false
          to()
        },
        focus: () => {
          foc = el.matches(":focus-visible")
          to()
        },
        blur: () => {
          foc = false
          to()
        },
      },
      mo = new MutationObserver(to)
    for (const k in on) el.addEventListener(k, on[k])
    mo.observe(el, { attributes: true, attributeFilter: ["disabled"] })
    const api = {
      el,
      o,
      part: me,
      set: (v: any) => {
        Object.assign(o, v)
        to()
        return api
      },
      hold: (v: any) => {
        held = !!v
        to()
        return api
      },
      destroy: () => {
        clearTimeout(bye)
        for (const k in on) el.removeEventListener(k, on[k])
        mo.disconnect()
        me.destroy()
        el.removeAttribute("data-lit")
      },
    }
    return api
  }
  // glyph: an svg line drawing that lights up by itself. paths: what to draw on a square of 24. on: lit or not. the light is strongest at the open lower end and falls out of it
  const maps = new Map()
  const glow = (paths: any, thick: any, size: any, l: any, t: any, W: any, H: any) => {
    const key = [paths, thick, size, l, t, W, H].join("|")
    if (maps.has(key)) return maps.get(key)
    const k = clamp(46 / size, 0.5, 2.4),
      w = Math.ceil((W * k) / 4) * 4,
      h = Math.ceil(H * k),
      c = document.createElement("canvas"),
      x: any = c.getContext("2d", { willReadFrequently: true })
    c.width = w
    c.height = h
    x.setTransform(((w / W) * size) / 24, 0, 0, ((h / H) * size) / 24, (l * w) / W, (t * h) / H)
    const g = x.createLinearGradient(0, 2, 0, 21)
    g.addColorStop(0, "rgb(255 255 255/.34)")
    g.addColorStop(1, "#fff")
    x.strokeStyle = g
    x.lineWidth = thick * clamp(size / 30, 0.7, 1.5)
    x.lineCap = x.lineJoin = "round"
    x.stroke(new Path2D(paths))
    const q = x.getImageData(0, 0, w, h).data,
      a = new Float32Array(w * h)
    for (let i = 0; i < a.length; i++) a[i] = q[i * 4 + 3] / 255
    const soft = (src: any, r: any, down: any) => {
      let A = src
      const go = (dx: any, dy: any, r: any) => {
        const B = new Float32Array(w * h),
          n = Math.max(1, Math.round(r))
        for (let y = 0; y < h; y++)
          for (let X = 0; X < w; X++) {
            let m = 0
            for (let j = -n; j <= n; j++) {
              const u = X + j * dx,
                v = y + j * dy
              if (u >= 0 && v >= 0 && u < w && v < h) m += A[v * w + u]
            }
            B[y * w + X] = m / (2 * n + 1)
          }
        A = B
      }
      for (let i = 0; i < 2; i++) {
        go(1, 0, r)
        go(0, 1, r)
      }
      if (down) {
        const B = new Float32Array(A),
          f = Math.exp(-1 / down)
        for (let y = 1; y < h; y++)
          for (let X = 0; X < w; X++) B[y * w + X] = Math.max(B[y * w + X], B[(y - 1) * w + X] * f)
        A = B
      }
      return A
    }
    const u = size * k,
      near = soft(a, u * 0.024, 0),
      far_ = soft(a, u * 0.13, u * 0.34),
      d = new Uint8Array(w * h)
    let m1 = 1e-6,
      m2 = 1e-6
    for (let i = 0; i < d.length; i++) {
      m1 = Math.max(m1, near[i])
      m2 = Math.max(m2, far_[i])
    }
    for (let i = 0; i < d.length; i++) {
      const X = i % w,
        y = (i / w) | 0,
        edge = smooth(Math.min(X, w - 1 - X, h - 1 - y) / (u * 0.28))
      d[i] = 255 * clamp(((0.3 * near[i]) / m1 + (0.56 * far_[i]) / m2) * edge, 0, 1)
    }
    const out = { w, h, d }
    if (maps.size > 200) maps.clear()
    maps.set(key, out)
    return out
  }
  function glyph(el: any, opt: any) {
    let lv: any = null
    return part(
      "glyph",
      9,
      el,
      Object.assign({ paths: "", line: 1.8, on: false, near: false, dot: 2.4 }, opt),
      () => Math.ceil((el.offsetWidth || 24) * 0.85),
      (s: any, dt: any) => {
        const o = s.o,
          to = o.on ? 1 : o.near ? 0.3 : 0
        if (lv === null || calm) lv = to
        lv = Math.abs(to - lv) < 0.004 ? to : lv + (to - lv) * (1 - Math.exp(-dt * 11))
        s.cv.style.opacity = s.still ? s.cv.style.opacity : lv.toFixed(3)
        el.style.setProperty("--lit", lv.toFixed(3))
        if (!lv) {
          if (s.still) {
            stir(s)
            s.cv.style.opacity = "0"
          }
          return false
        }
        const [l, t] = s.box,
          W = s.cv.width / s.dpr,
          H = s.cv.height / s.dpr,
          map = glow(o.paths, o.line, s.w, l, t, W, H),
          at = (b: any, high: any) =>
            s.print(
              {
                map,
                b,
                cell: Math.SQRT2 * Math.max(1.6, (o.dot * s.dpr) / Math.SQRT2),
                deep2: s.ink().deep,
                hot2: s.ink().hot,
                fill1: s.ink().fill,
                fill2: s.ink().fill,
              },
              null,
              null,
              high,
            )
        if (lv === 1 && !calm) {
          s.calmDown(at, 1)
          return false
        }
        if (s.still) stir(s)
        at(calm ? 0.6 : breath(now() / 1000), false)
        return !calm
      },
    )
  }
  const FULL = new Uint8Array([0, 0, 255, 255])
  // bars of light: a bar chart or a chosen row. values: 0 to 1. on: which one is lit in color. rest: how bright the others are
  function bars(el: any, opt: any) {
    let V: any = null,
      W: any = null,
      hov = -1
    const me: any = part(
      "bars",
      6,
      el,
      Object.assign(
        {
          values: [1],
          on: 0,
          rest: 1,
          solid: 60,
          pour: 0.5,
          gap: 8,
          radius: 10,
          stagger: 0.02,
          labels: null,
          near: -1,
          onChange: null,
        },
        opt,
      ),
      (o: any) => (o.values.length > 1 ? 2 : 130),
      (s: any, dt: any, n: any) => {
        const o = s.o,
          N = o.values.length
        if (!V || V.length !== N) {
          if (V) s.fit()
          V = o.values.map((v: any, i: any) => ({
            v: calm || N === 1 || SOFT ? v : 0,
            wait: i * o.stagger,
          }))
          W = o.values.map((_: any, i: any) => (i === o.on ? 2 : o.rest))
          s.key = o.values
        }
        if (s.key !== o.values) {
          const same = s.key.join() === o.values.join()
          s.key = o.values
          if (!same)
            /* told the same twice: no second start */ V.forEach((a: any, i: any) => {
              a.wait = Math.abs(i - Math.max(0, o.on)) * o.stagger
            })
        }
        let busy = false
        const u = new Uint8Array(N * 4)
        for (let i = 0; i < N; i++) {
          const a = V[i]
          if (a.wait > 0) {
            a.wait -= dt
            busy = true
          } else {
            const d = o.values[i] - a.v
            if (Math.abs(d) < 0.0004 || calm) a.v = o.values[i]
            else {
              busy = true
              a.v += d * (1 - Math.exp(-dt * 8))
            }
          }
          const g =
              i === o.on ? 2 : i === (hov < 0 ? o.near : hov) ? Math.max(o.rest, 1.34) : o.rest,
            e: any = g - W[i]
          if (Math.abs(e) < 0.004 || calm) W[i] = g
          else {
            busy = true
            W[i] += e * (1 - Math.exp(-dt * 9))
          }
          const y = Math.round(clamp(1 - a.v, 0, 1) * 65535)
          u[i * 4] = y >> 8
          u[i * 4 + 1] = y & 255
          u[i * 4 + 2] = Math.round(W[i] * 127.5)
          u[i * 4 + 3] = 255
        }
        const live = !calm && !tired,
          c = s.ink(),
          z = s.silver(),
          at = (b: any, high: any) =>
            s.print(
              {
                ra: Math.min(o.radius, ((s.w + o.gap) / N - o.gap) * 0.3),
                e: [N, o.gap, o.solid, o.pour * (calm ? 1 : 0.9 + 0.22 * b)],
                deep: z.deep,
                hot: z.hot,
                deep2: c.deep,
                hot2: c.hot,
                fill1: z.fill,
                fill2: c.fill,
              },
              u,
              null,
              high,
            )
        if (live && !busy && s.inked) {
          s.calmDown(at, 1)
          if (s.dirty && o.frame)
            o.frame(
              V.map((a: any) => a.v),
              W,
            )
          return false
        }
        s.inked = !busy
        if (s.still) stir(s)
        at(breath(n / 1000), false)
        if (o.frame)
          o.frame(
            V.map((a: any) => a.v),
            W,
          )
        return busy || live
      },
    )
    if (!me.o.onChange) return me // with onChange every bar is a real button, its whole column can be clicked. pointing only tints it, a click lights it and runs through its neighbours
    const hits: any = [],
      row = document.createElement("div")
    row.className = "light-bars-hits"
    row.setAttribute("role", "radiogroup")
    if (el.getAttribute("aria-label")) row.setAttribute("aria-label", el.getAttribute("aria-label"))
    el.append(row)
    const choose: any = (i: any) => {
      const o = me.o
      if (V && !calm)
        V.forEach((a: any, j: any) => {
          const far = Math.abs(j - i)
          a.v *= 1 - 0.16 * Math.exp(-far * 0.9)
          a.wait = far * 0.025
        })
      o.on = i
      sync()
      me.go()
      o.onChange(i)
    }
    const sync = () => {
      const o = me.o,
        n = o.values.length
      el.style.setProperty("--bars-gap", o.gap + "px")
      while (hits.length > n) hits.pop().remove()
      while (hits.length < n) {
        const b = document.createElement("button"),
          i = hits.length
        hits.push(b)
        b.type = "button"
        b.setAttribute("role", "radio")
        row.append(b)
        b.addEventListener("pointerenter", (e) => {
          if (e.pointerType !== "touch") {
            hov = i
            me.go()
          }
        })
        b.addEventListener("pointerleave", () => {
          hov = -1
          me.go()
        })
        b.addEventListener("click", () => choose(i))
      }
      hits.forEach((b: any, i: any) => {
        const on: any = i === o.on
        b.setAttribute("aria-checked", String(on))
        b.tabIndex = on || (!i && !(o.on >= 0)) ? 0 : -1
        b.setAttribute(
          "aria-label",
          o.labels && o.labels[i] !== undefined ? String(o.labels[i]) : String(i + 1),
        )
      })
    }
    row.addEventListener("keydown", (e) => {
      const n = me.o.values.length,
        i = hits.findIndex((b: any) => b === document.activeElement),
        j =
          e.key === "ArrowRight" || e.key === "ArrowUp"
            ? i + 1
            : e.key === "ArrowLeft" || e.key === "ArrowDown"
              ? i - 1
              : e.key === "Home"
                ? 0
                : e.key === "End"
                  ? n - 1
                  : -9
      if (j < -1 || i < 0) return
      e.preventDefault()
      const t = (j + n) % n
      choose(t)
      hits[t].focus()
    })
    const set0 = me.set,
      end0 = me.destroy
    me.set = (v: any) => {
      set0(v)
      sync()
      return me
    }
    me.destroy = () => {
      end0()
      row.remove()
      el.style.removeProperty("--bars-gap")
    }
    sync()
    return me
  }
  // the card itself is the progress. value: 0 to 1, or null when nobody knows how long. mark the words inside with data-ink: they turn dark where the light passes under them
  // how far past the front (in softnesses) black and pale words are equally easy to read. there the words change color
  const turnAt = (c: any, g: any) => {
    const top = Math.max(...c.deep),
      at = (n: any) => {
        const k = smooth(
          (1.15 * (0.68 * Math.exp(-1.35 * n * n) + 0.32 * Math.exp(-1.1 * n))) / 1.1,
        )
        return (
          lum(
            c.hot.map((h: any, i: any) => {
              const d = c.deep[i] / top
              return clamp(h * (d + (1 - d) * k * k) * k + g * (1 - k), 0, 1)
            }),
          ) < 0.18
        )
      },
      from = at(0)
    for (let n = 0; n < 3; n += 0.02) if (at(n) !== from) return n * 0.85
    return 0.6
  } // .85: measured on the printed dots
  function load(el: any, opt: any) {
    let ink0: any = null,
      turn_ = 0.5,
      drawn = 0,
      count = 0,
      spots: any = []
    const set_ = new WeakMap()
    let v: any = null,
      done = 0,
      T = 0,
      up = 0,
      over = false
    const me: any = part(
      "load",
      7,
      el,
      Object.assign({ value: 0, soft: 62, pour: 96, rest: false, inside: false, rate: 16 }, opt),
      (o: any) => (o.inside ? 2 : Math.ceil(o.pour * 2.6) + 10),
      (s: any, dt: any, n: any) => {
        const o = s.o,
          idk = o.value == null,
          to = idk ? 0 : clamp(o.value, 0, 1)
        T += dt * o.speed
        if (v === null || calm) v = calm || SOFT ? to : 0
        v =
          Math.abs(to - v) < 0.0006
            ? to
            : v + (to - v) * (1 - Math.exp(-dt * (o.rest ? o.rate : 4.2)))
        done = clamp(done + (!idk && !o.rest && v >= 1 ? dt / 0.75 : -dt / 0.3), 0, 1)
        if (calm) done = v >= 1 && !o.rest ? 1 : 0
        up += ((over && done > 0.5 ? 1 : 0) - up) * (1 - Math.exp(-dt * 7))
        const moving = s.dirty || (v !== to && !idk) || done > 0
        if (!moving && s.still === false && n - drawn < 30 && !calm) return true
        drawn = n
        const D = smooth(done),
          soft = s.flat ? 0 : Math.min(o.soft, s.w * 0.16),
          b = calm ? 0.6 : breath(now() / 1000)
        const now_ = soft * (1 + (o.rest ? 0 : (1 - D) * 0.34 * Math.sin(T * 3.1))),
          high = over && done > 0.5 ? 1 : 0,
          settled =
            !calm && !idk && v === to && (o.rest || (done >= 1 && Math.abs(up - high) < 0.003)),
          at_: any = (b: any, hi: any) =>
            s.print(
              {
                e: [
                  idk ? -1 : v,
                  o.rest ? now_ * (0.78 + 0.44 * b) : now_,
                  o.pour * (0.42 + D * (0.42 + 0.16 * b + 0.26 * up)),
                  D,
                ],
                t: calm ? 0.9 : T,
                deep2: s.ink().deep,
                hot2: s.ink().hot,
                fill1: s.ink().fill,
                fill2: s.ink().fill,
              },
              undefined,
              undefined,
              hi,
              done > 0 ? 0 : 92,
            )
        if (settled) {
          up = high
          s.calmDown(at_, 1)
        } else {
          if (s.still) stir(s)
          at_(b, false)
        }
        if (ink0 !== s.ink()) {
          ink0 = s.ink()
          turn_ = turnAt(ink0, s.white ? 1 : 0)
        }
        const at = idk || v <= 0 ? -1e4 : v * s.w + now_ * (turn_ - 0.35 * (1 - v) + D * 2.6),
          me_ = s.dirty || count++ % 12 === 0 ? el.getBoundingClientRect() : null
        if (me_)
          spots = [...el.querySelectorAll("[data-ink]")].map((n) => {
            const r = n.getBoundingClientRect(),
              z = zoomed(el, me_),
              y = clamp((r.top + r.height / 2 - me_.top) / z / s.h, 0, 1) * 2 - 1
            return { n, y, x: (s.flip ? me_.right - r.right : r.left - me_.left) / z }
          })
        for (const { n, x, y } of spots) {
          const t = Math.max(-9999, at - 0.24 * now_ * y * y * (1 - D) - x).toFixed(1) + "px"
          if (set_.get(n) !== t) {
            set_.set(n, t)
            n.style.setProperty("--at", t)
          }
        }
        el.classList.toggle("is-done", done > 0.5)
        el.toggleAttribute("data-done", done > 0.5)
        if (o.frame) o.frame(v, D)
        return !calm && !settled
      },
    )
    const on: any = {
      pointerenter: (e: any) => {
        over = e.pointerType !== "touch"
        me.go()
      },
      pointerleave: () => {
        over = false
        me.go()
      },
    }
    for (const k in on) {
      el.addEventListener(k, on[k])
      me.off.push(() => el.removeEventListener(k, on[k]))
    }
    return me
  }
  return {
    bars,
    load,
    glide,
    small,
    glyph,
    button: (el: any, o: any) => make_("button", el, o),
    aura: (el: any, o: any) => make_("aura", el, o),
    field: (el: any, o: any) => make_("field", el, o),
    colors,
    motions,
    color,
    css,
    breath,
    calm: STILL,
    beat: {
      on: (up: any, cv: any) => {
        const a = up.beat_ || (up.beat_ = { up, cv, both: false })
        rest_(a, 1)
      },
      off: (up: any) => {
        if (up.beat_) stir(up.beat_)
      },
    },
    core: {
      soft,
      weak,
      flat2d,
      all,
      warm,
      wake,
      watch,
      turned: (f: any) => {
        turns.add(f)
        return () => {
          turns.delete(f)
        }
      },
      suit,
      tone,
      bright,
      zoomed,
      ground,
      blend,
      exact,
      stamp,
      batch,
      GECKO,
      twin,
      layer,
      rest: rest_,
      stir,
      get tired() {
        return tired
      },
      now: () => now(),
    },
    clock: (f: any) => {
      now = f
    },
    tick: () => {
      cancelAnimationFrame(raf)
      tick()
      cancelAnimationFrame(raf)
      raf = 0
      thump()
    },
  } // clock and tick: only for recording, one exact frame at a time
}
