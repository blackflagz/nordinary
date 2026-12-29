/*! Nordinary, MIT licence, (c) 2026 Hamza Atabrour */
/* Ribbons: many bent bands of soft light, with words printed on them, for almost nothing. Needs light.js. The ball is made of these.
     const R = Light.ribbons(box, { w, h, rows, slots, breathe:[top, bottom] })
     R.band(i, j, x, y, half, light, solid, silver, reach, paper, squash [, sx, sy])   one step across one band
     R.done(i, slot, ink)      band i is ready. slot = which label, ink = how visible it is
     R.word(slot, draw)        prints one label. it stays until something else is printed in its slot
     R.live(paint, b, now)     one moving picture. paint(b) fills the bands, b = the breath, 0 to 1
     R.rest(paint)             nothing moves any more: two pictures, breath out and breath in. the page's one slow heartbeat fades between them
     R.size(w, h, more)  R.ink(color)  R.destroy()
   Four ideas keep it light:
     1. a band is a strip of triangles, so only the pixels it covers are worked on
     2. the soft light is worked out on a small map (one point for every 2 x 2 px) and printed as dots from there. crisp edges and words are drawn at full size on top
     3. a label is printed once, when its row comes into view, then only bent. a list of ten thousand rows costs the same as a list of twenty
     4. at rest there is no drawing at all
   Without WebGL2 the same bands are drawn plain. */
(root => {
'use strict';
const COL = 116, F = 14, DIP = 2, CW = 520, CH = 44;
const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;`; // phones read pictures roughly unless told not to, and the glow would show steps
const DOTS = `uniform vec3 hot[2],deep[2],fill[2],rim[2];uniform float dpr,dotpx,wh;uniform vec3 g; // wh = 1 on a white page (a color there is never stronger than its own cover: Firefox shows the overflow as green specks): there the light is color laid over the page, on black it is added to the dark
float rnd(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 ramp(float l,float w){float k=smoothstep(0.,1.1,l);vec3 a=hot[0]*mix(deep[0],vec3(1),k*k)*k,b=hot[1]*mix(deep[1],vec3(1),k*k)*k;return mix(a,b,w);}
float dot_(float p,float c,vec2 q,float am){float m=smoothstep(.1,.95,c),s=mix(.215,.46,sqrt(m));return mix(p,c*exp(-dot(q,q)/(2.*s*s))/(6.2832*s*s),am*mix(1.,.3,m));}
const mat2 M=mat2(.70710678,-.70710678,.70710678,.70710678);`;
const STRIP = HEAD + `layout(location=0)in vec4 c;layout(location=1)in vec4 m;layout(location=2)in vec4 k;layout(location=3)in vec2 r;uniform vec2 size;uniform float mode,lean;
out vec4 a;out vec4 e;out vec4 z;void main(){float H=mode<.5?m.y+k.y*4.:mode<1.5?m.y+1.5:22.*k.w;vec2 p=c.xy+(mode>1.5?vec2(c.z*lean,c.w):c.zw)*m.x*H;a=vec4(m.x*H,m.y,m.z,m.w);e=vec4(k.x,k.y,k.z,m.x);z=vec4(p,r);gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);}`;
const GLOW = HEAD + `in vec4 a;in vec4 e;in vec4 z;out vec4 o;void main(){float D=abs(a.x)-a.y,t=clamp(1.+D/max(a.y,1.),0.,1.),l=a.z*(D<0.?1.16*exp(-.6*t*t*t):.637*exp(-D/e.y)),p=l*l;o=vec4(p,p*e.x,0.,1.);}`;
const FULL = HEAD + `layout(location=0)in vec4 c;out vec2 v;void main(){v=c.xy*.5+.5;gl_Position=vec4(c.xy,0.,1.);}`;
const PRINT = HEAD + DOTS + `in vec2 v;out vec4 o;uniform sampler2D map;uniform vec2 px;
void main(){vec2 f=vec2(v.x,1.-v.y)*px,A=texture(map,v).xy;if(A.x<1e-5){o=vec4(0.);return;}float cell=floor(dotpx*dpr+.5);vec2 rf=M*(f-.5),id=floor(rf/cell),d=(rf-(id+.5)*cell)/cell,c=((id+.5)*cell)*M+.5;
 float a=sqrt(A.x),b=sqrt(texture(map,vec2(c.x,px.y-c.y)/px).x),l=dot_(a,clamp(b,a*.5,a*1.8+.01),d,.94);l+=(rnd(floor(f)+.5)+rnd(floor(f)+91.5)-1.)*.03*a;float al=clamp(smoothstep(0.,1.1,l)*40.-.02,0.,1.);vec3 r=ramp(l,A.y/A.x);if(wh>.5){float k=smoothstep(0.,1.1,l);o=vec4(min(r,vec3(k)),k);return;}o=vec4(max(g+r*(1.-g)-g*(1.-al),0.)*step(.002,al),al);}`;
const SOLID = HEAD + DOTS + `in vec4 a;in vec4 e;in vec4 z;out vec4 o;uniform vec2 px,mid;
void main(){float D=abs(a.x)-a.y,w=.75*max(fwidth(D),.2),cov=(1.-smoothstep(-w,w,D))*a.w*min(a.y*2.,1.);if(cov<.003)discard;vec2 f=vec2(gl_FragCoord.x,px.y-gl_FragCoord.y);float cell=floor(dotpx*dpr+.5);vec2 rf=M*(f-.5),d=fract(rf/cell)-.5;
 float lit=smoothstep(.72,.98,a.z),l=dot_(a.z,a.z,d,.9*(1.-lit)),along=smoothstep(mid.x,mid.y,abs(z.x-px.x/dpr*.5));vec3 C=ramp(l,e.x),so=mix(mix(fill[0],hot[0],along),mix(fill[1],hot[1],along),e.x)+(rnd(floor(f)+7.5)+rnd(floor(f)+33.5)-1.)*.012;
 float thin=(.8*lit+.5*(1.-lit)*a.z)*(1.-smoothstep(0.,1.3,abs(D+.8)))*step(2.,a.y),A=smoothstep(.22,.5,a.z);
 if(wh>.5){float k=smoothstep(0.,1.1,l),al=max(k,A);C+=g*(al-k);C=mix(mix(C,so,lit),mix(rim[0],rim[1],e.x),thin);al=mix(mix(al,1.,lit),1.,thin);o=vec4(min(C,vec3(al)),al)*cov;return;}
 C=mix(C,so,lit);C=mix(C,vec3(1),thin);o=vec4(C*cov,cov*A);}`;
const WORDS = HEAD + `in vec4 a;in vec4 e;in vec4 z;out vec4 o;uniform sampler2D map;uniform float n;uniform vec3 pen;void main(){float u=e.z/520.+.5;if(u<0.||u>1.||z.w<.01)discard;float k=texture(map,vec2(u,(z.z+.5+e.w*.5)/n)).r*z.w;o=vec4(pen*k,k);}`;

root.Light.ribbons = (box, { w, h, rows, words = [], slots = words.length, breathe = [0, h], mid = [30, 330], sharp = 3, lean = 1, dot = 3.2, ground = [.0196, .0196, .0196], unit = 1, sheet: sk = 2, plain = false, lost = null }) => {
  const cv = document.createElement('canvas'), up = document.createElement('canvas'); for (const c of [up, cv]) { c.className = 'light-band'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;left:0;pointer-events:none;max-width:none'; box.prepend(c); } up.style.opacity = '0';
  const core = root.Light, white = () => core.core.bright(ground), silver = core.colors.silver, still = core.calm, V = new Float32Array(rows * (COL + 1) * 2 * F), row = (COL + 1) * 2 * F; let q = 1, dpr = 0, asked = sk, A = core.colors.ice, B = silver, top = 1;
  const gl = plain ? null : cv.getContext('webgl2', { failIfMajorPerformanceCaveat: true, alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }), who = gl && gl.getExtension('WEBGL_debug_renderer_info'), slow = who && /swiftshader|llvmpipe|softpipe|basic render|software/i.test(String(gl.getParameter(who.UNMASKED_RENDERER_WEBGL))), // the processor imitating a graphics chip: the plain version is far lighter
    G = gl && !slow && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) ? print3(gl) : plain2();
  function print3(gl) {
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pure = c => { const m = Math.max(...c); return c.map(v => v / m); };
    const prog = (vs, fs) => { const P = gl.createProgram(), at = new Map(); gl.attachShader(P, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(P); return { P, u: (n, ...v) => { if (!at.has(n)) at.set(n, gl.getUniformLocation(P, n)); const l = at.get(n); if (l) gl['uniform' + v.length + 'f'](l, ...v); } }; };
    const glow = prog(STRIP, GLOW), print = prog(FULL, PRINT), solid = prog(STRIP, SOLID), word = prog(STRIP, WORDS), all = [glow, print, solid, word]; for (const p of all) if (!gl.getProgramParameter(p.P, gl.LINK_STATUS) && !gl.isContextLost()) throw Error('Light: ' + gl.getProgramInfoLog(p.P));
    const each = f => { for (const p of all) { gl.useProgram(p.P); f(p); } }, three = (p, n, c) => p.u(n, c[0], c[1], c[2]);
    // bands: every step across is two corners, one buffer for all of them
    const I = new Uint16Array(rows * COL * 6); for (let i = 0, n = 0; i < rows; i++) for (let j = 0; j < COL; j++) { const a = (i * (COL + 1) + j) * 2; I.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], n); n += 6; }
    const strips = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(strips); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V.byteLength, gl.DYNAMIC_DRAW); [4, 4, 4, 2].reduce((o, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, F * 4, o * 4); return o + n; }, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    const whole = gl.createVertexArray(); gl.bindVertexArray(whole); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    const tex = min => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
    const map = tex(gl.LINEAR), fb = gl.createFramebuffer(), sheet = tex(gl.LINEAR_MIPMAP_LINEAR), an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    let mw = 1, mh = 1, stale = false, pen = null; const paper = document.createElement('canvas');
    const blank = () => { sk = Math.min(sk, Math.floor(gl.getParameter(gl.MAX_TEXTURE_SIZE) / (CH * Math.max(1, slots)) * 2) / 2); paper.width = CW * sk; paper.height = CH * sk; pen = paper.getContext('2d', { alpha: false, willReadFrequently: true }); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, CW * sk, CH * sk * Math.max(1, slots), 0, gl.RED, gl.UNSIGNED_BYTE, null); stale = true; }; blank();
    return { size() { mw = Math.ceil(w / DIP); mh = Math.ceil(h / DIP); gl.bindTexture(gl.TEXTURE_2D, map); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, mw, mh, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0); each(p => { p.u('size', w, h); p.u('mid', mid[0], mid[1]); p.u('dotpx', dot); p.u('n', Math.max(1, slots)); p.u('lean', lean); three(p, 'g', ground); three(p, 'pen', white() ? [.047, .055, .07] : [.96, .96, .96]); p.u('wh', white() ? 1 : 0); p.u('mode', p === word ? 2 : p === solid ? 1 : 0); }); },
      fit() { each(p => { p.u('dpr', dpr); p.u('px', cv.width, cv.height); }); }, ink() { each(p => { for (const [i, c] of [A, B].entries()) { three(p, `hot[${i}]`, c.hot); three(p, `deep[${i}]`, pure(c.deep)); three(p, `fill[${i}]`, c.fill); three(p, `rim[${i}]`, c.rim || [1, 1, 1]); } }); }, blank,
      word(i, f) { pen.setTransform(1, 0, 0, 1, 0, 0); pen.fillStyle = '#000'; pen.fillRect(0, 0, paper.width, paper.height); pen.setTransform(sk, 0, 0, sk, CW / 2 * sk, CH / 2 * sk); f(pen); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, CH * sk * i, gl.RED, gl.UNSIGNED_BYTE, paper); stale = true; },
      draw() { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V); if (stale) { gl.bindTexture(gl.TEXTURE_2D, sheet); gl.generateMipmap(gl.TEXTURE_2D); stale = false; } gl.enable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, mw, mh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(glow.P); gl.bindVertexArray(strips); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(print.P); gl.bindTexture(gl.TEXTURE_2D, map); gl.bindVertexArray(whole); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(strips); gl.useProgram(solid.P); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); if (slots) { gl.useProgram(word.P); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); } },
      end() { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } }; }
  // no WebGL2: the same shapes, plain, so nothing is ever missing
  function plain2() { let c2 = cv; if (gl) { c2 = document.createElement('canvas'); c2.style.cssText = cv.style.cssText; c2.setAttribute('aria-hidden', 'true'); cv.replaceWith(c2); } const x = core.core.flat2d(c2), print = [], css = core.css, n = () => {}; return { flat: true, cv: c2, size: n, fit: n, ink: n, blank: n, word(i, f) { print[i] = f; }, end: n,
    draw() { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); for (let i = 0; i < rows; i++) { const a = i * row, S = 2 * F, m = a + (COL >> 1) * S, k = V[m + 6], X = V[m], r = V[a + COL * S]; if (k < .01) continue; x.beginPath(); for (let j = 0; j <= COL; j += 2) { const o = a + j * S; x.lineTo(V[o] - V[o + 2] * V[o + 5], V[o + 1] - V[o + 3] * V[o + 5]); } for (let j = COL; j >= 0; j -= 2) { const o = a + j * S; x.lineTo(V[o] + V[o + 2] * V[o + 5], V[o + 1] + V[o + 3] * V[o + 5]); }
        const c = V[m + 8] < .5 ? A : B; if (k > .72) { const g = x.createLinearGradient(2 * X - r, 0, r, 0); g.addColorStop(0, css(c.hot)); g.addColorStop(.5, css(c.fill)); g.addColorStop(1, css(c.hot)); x.fillStyle = g; x.globalAlpha = 1; } else { x.fillStyle = css(c.fill); x.globalAlpha = Math.min(1, k * .85); } x.fill();
        const f = print[V[m + 12]], ink = V[m + 13]; if (f && ink > .01) { x.save(); x.translate(X, V[m + 1]); x.scale(unit, V[m + 11]); x.globalAlpha = ink; f(x); x.restore(); } } x.globalAlpha = 1; } }; }
  const view = G.cv || cv, fit = d => { if (d === dpr) return; dpr = d; view.width = Math.round(w * d); view.height = Math.round(h * d); G.fit(); };
  let prev = 0, rested = false, seen = true, sum = 0, count = 0, before = 0, qWas = 1, kept = false, lowered = 0; const see = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (rested) seen ? core.beat.on(up) : core.beat.off(up); }); see.observe(view);
  // a slow machine moves a softer picture, never fewer of them. if softer does not help (a phone that saves battery shows 30 a second anyway) it stays sharp
  const pace = dt => { if (kept || dt <= 0 || dt > 200) return; sum += dt; if (++count < 12) return; const a = sum / count; sum = count = 0; if (before) { if (a > before * .85) { q = qWas; kept = true; } before = 0; } else if (a > 24 && q > .5) { before = a; qWas = q; q = Math.max(.5, q - .25); lowered = performance.now(); } };
  const wake = () => { if (rested) { rested = false; core.beat.off(up); } };
  const R = { COL, cv: view, up, flat: !!G.flat, frames: 0, printed: 0, get sharpness() { return dpr; },
    size(W, H, { breathe: b = breathe, mid: m = mid, unit: u = unit, dot: d = dot, ground: g = ground, sheet = sk } = {}) { w = W; h = H; breathe = b; mid = m; unit = u; dot = d; ground = g; top = Math.min(devicePixelRatio || 1, sharp); dpr = 0; wake(); view.style.top = '0'; view.style.width = w + 'px'; view.style.height = h + 'px'; up.style.width = w + 'px'; up.style.top = breathe[0] + 'px'; up.style.height = breathe[1] - breathe[0] + 'px'; if (sheet !== asked) { asked = sk = sheet; G.blank(); } G.size(); fit(top * q); },
    ink(a, b = silver) { A = a; B = b; G.ink(); }, word(i, f) { R.printed++; G.word(i, f); },
    band(i, j, x, y, half, light, solid_, silver, reach, paper, squash, sx = 0, sy = 0) { const a = i * row + j * 2 * F; for (let s = 0; s < 2; s++) { const o = a + s * F; V[o] = x; V[o + 1] = y; V[o + 2] = sx; V[o + 3] = sy; V[o + 4] = s ? 1 : -1; V[o + 5] = half; V[o + 6] = light; V[o + 7] = solid_; V[o + 8] = silver; V[o + 9] = reach; V[o + 10] = paper; V[o + 11] = squash; } },
    done(i, word_, ink) { const a = i * row, S = 2 * F; for (let j = 0; j <= COL; j++) { const o = a + j * S, l = a + Math.max(0, j - 1) * S, r = a + Math.min(COL, j + 1) * S; let nx = V[o + 2], ny = V[o + 3]; if (!ny) { const dx = V[r] - V[l], dy = V[r + 1] - V[l + 1], n = Math.sqrt(dx * dx + dy * dy) || 1; nx = -dy / n; ny = dx / n; } for (let s = 0; s < 2; s++) { const p = o + s * F; V[p + 2] = nx; V[p + 3] = ny; V[p + 12] = word_; V[p + 13] = ink; } } },
    live(paint, b, now) { wake(); pace(now - prev); prev = now; fit(top * q); paint(b); G.draw(); R.frames++; },
    rest(paint) { prev = sum = count = before = 0; if (!kept && q < 1 && performance.now() - lowered > 20000) q = Math.min(1, q + .25); fit(top); if (still || G.flat || box.closest('[data-light-motion="off"]')) { wake(); up.style.opacity = '0'; paint(.6); G.draw(); R.frames++; return; } const Y = Math.max(0, Math.round(breathe[0] * dpr)), H = Math.round((breathe[1] - breathe[0]) * dpr); if (up.width !== view.width || up.height !== H) { up.width = view.width; up.height = H; }
      const x = core.core.flat2d(up); paint(1); G.draw(); x.globalCompositeOperation = 'copy'; x.drawImage(view, 0, Y, view.width, H, 0, 0, view.width, H); paint(0); G.draw(); R.frames += 2; rested = true; if (seen) core.beat.on(up); },
    destroy() { lost = null; see.disconnect(); wake(); up.remove(); view.remove(); G.end(); } };
  if (gl) cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) lost(); });
  R.size(w, h); R.ink(A, B); words.forEach((f, i) => R.word(i, f)); return R; };
})(typeof window !== 'undefined' ? window : globalThis);
