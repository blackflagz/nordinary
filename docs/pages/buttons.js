/* help pages: buttons */
(() => { const { COLORS, MOTION, CODE } = window.KIT, FILL = [['flow', 'Light runs through it'], ['tide', 'Light rises in it'], ['solid', 'One even color']]; Object.assign(window.PARTS, {
actions: { say: 'Things to do, side by side. The main one comes first.', files: ['light', 'wave'], react: 'light-wave',
  opt: { a: 'Export', b: 'Copy', c: 'Delete', color: 'ice', rest: 'silver', motion: 'bold' }, words: ['a', 'b', 'c'], pick: { color: COLORS, rest: COLORS, motion: MOTION },
  html: CODE`
<div class="light-wave-tabs is-actions" id="row" aria-label="File">  ~ The row. It is as wide as its place.
  <button id="save">{a}</button>  ~ The main one. The light waits here.
  <button>{b}</button>
  <button>{c}</button>
</div>

<script>
  Light.wave.actions(row, {
    color: '{color}',  ~ The light when somebody points at one.
    rest: '{rest}',  ~ The light while it waits.
    motion: '{motion}',  ~ How much it moves.
  })
  save.onclick = () => {}  ~ Normal buttons. What they do is yours.
</script>`,
  jsx: CODE`
import { WaveActions } from "@/components/ui/light-wave"

<WaveActions
  aria-label="File"  ~ Read aloud to people who cannot see the row.
  items={[
    { label: "{a}", onClick: () => {} },  ~ The main one. The light waits here.
    { label: "{b}", onClick: () => {} },
    { label: "{c}", onClick: () => {} },
  ]}
  color="{color}"  ~ The light when somebody points at one.
  rest="{rest}"  ~ The light while it waits.
  motion="{motion}"  ~ How much it moves.
/>`,
  can: [['<svg> before a word', 'Becomes the icon of that button'], ['disabled', 'Pale, and the light passes over it'], ['fill: \'tide\'', 'The light rises in the button instead of running through it']],
  keys: [['Tab', 'The next button'], ['Enter or space', 'Presses it']], other: [['button', 'Big button', 'for the one step that counts on a page'], ['edge', 'Buttons of a box', 'when they belong to a box or a window'], ['tabs', 'Tabs', 'when a click opens something and stays chosen']] },
edge: { say: 'The lower edge of the box becomes its buttons.', files: ['light', 'wave'], react: 'light-wave', w: 480,
  opt: { a: 'Send', b: 'Delete', color: 'ice', second: 'neon', rest: 'silver', motion: 'bold' }, words: ['a', 'b'], pick: { color: COLORS, second: COLORS, rest: COLORS, motion: MOTION },
  html: CODE`
<style>
  .box { padding: 34px 46px 0; border-radius: 24px;  ~ No room below: the buttons are the edge.
    background: color-mix(in srgb, currentColor 6%, transparent) }  ~ Any color. The buttons take it over.
</style>
<div class="box">
  <b>Orders, December</b>
  <p>One file, ready to send.</p>
  <div class="light-edge" id="edge" aria-label="This file">  ~ Always the last thing in the box.
    <button data-main id="send">{a}</button>  ~ The one that counts. The light waits here.
    <button data-color="{second}">{b}</button>  ~ A color of its own. Red for delete.
  </div>
</div>

<script>
  Light.wave.edge(edge, {
    color: '{color}',  ~ The light of the main button.
    rest: '{rest}',  ~ The light while nobody points at it.
    motion: '{motion}',  ~ How much it moves.
  })
  send.onclick = () => {}  ~ Normal buttons. What they do is yours.
</script>`,
  jsx: CODE`
import { WaveEdge } from "@/components/ui/light-wave"

<div className="rounded-3xl bg-neutral-900 px-12 pt-8">  ~ No room below: the buttons are the edge.
  <b>Orders, December</b>
  <p className="mb-8">One file, ready to send.</p>
  <WaveEdge  ~ Always the last thing in the box.
    aria-label="This file"
    items={[
      { label: "{a}", main: true, onClick: () => {} },  ~ The one that counts. The light waits here.
      { label: "{b}", color: "{second}", onClick: () => {} },  ~ A color of its own. Red for delete.
    ]}
    color="{color}"  ~ The light of the main button.
    motion="{motion}"  ~ How much it moves.
  />
</div>`,
  can: [['--pad: 46px', 'In css, when the box has other room at its sides'], ['In a window', 'Light.dialog starts it by itself']],
  keys: [['Tab', 'The next button'], ['Enter or space', 'Presses it']], other: [['actions', 'Buttons in a row', 'when there is no box around them'], ['dialog', 'Window', 'when the box should open above the page']] },
arrow: { say: 'One step back, one step on.', files: ['light', 'wave'], react: 'light-wave',
  opt: { wide: '60', color: 'ice', motion: 'bold' }, words: [], pick: { wide: [['60', 'as we use it'], ['96', 'a longer arrow'], ['140', 'a very long one']], color: COLORS, motion: MOTION },
  html: CODE`
<style>
  .light-wave-arrow { width: {wide}px }  ~ Wider than 60 is a longer arrow.
  #turn { display: flex; justify-content: center; align-items: center }
  #month { width: 160px; text-align: center }
</style>
<div id="turn">
  <button class="light-wave-arrow" id="before" aria-label="Before"></button>  ~ These words are read aloud.
  <b id="month">June</b>
  <button class="light-wave-arrow" id="after" aria-label="Next"></button>
</div>

<script>
  Light.wave.arrow(before, { back: true, color: '{color}', motion: '{motion}' })  ~ back turns it around.
  Light.wave.arrow(after, { color: '{color}', motion: '{motion}' })
  let at = 1; const months = ['May', 'June', 'July']
  const go = n => { at = (at + n + 3) % 3; month.textContent = months[at] }
  before.onclick = () => go(-1)  ~ Normal buttons. What they do is yours.
  after.onclick = () => go(1)
</script>`,
  jsx: CODE`
import { WaveArrow } from "@/components/ui/light-wave"

<div className="flex items-center gap-10">
  <WaveArrow
    back  ~ Turns it around.
    aria-label="Before"  ~ These words are read aloud.
    color="{color}"
    motion="{motion}"  ~ How much it moves.
    style={{ width: {wide} }}  ~ Wider than 60 is a longer arrow.
    onClick={() => {}}
  />
  <b>June</b>
  <WaveArrow
    aria-label="Next"
    color="{color}"
    motion="{motion}"
    style={{ width: {wide} }}
    onClick={() => {}}
  />
</div>`,
  can: [['disabled', 'Pale, for the first and the last step'], ['on: true', 'Keeps it lit without pointing at it']],
  keys: [['Enter or space', 'Presses it']], other: [['pair', 'Back and next', 'when words are clearer than arrows'], ['pages', 'Pages', 'when people should see how many there are']] },
pair: { say: 'Two steps in one wave. The light goes to the one you take.', files: ['light', 'wave'], react: 'light-wave', w: 420,
  opt: { a: 'Back', b: 'Next', color: 'ice', fill: 'flow', motion: 'bold' }, words: ['a', 'b'], pick: { color: COLORS, fill: FILL, motion: MOTION },
  html: CODE`
<div class="light-wave-pair" id="steps">  ~ As wide as its place.
  <button>{a}</button>  ~ The first one leans to the left.
  <button id="next">{b}</button>
</div>

<script>
  Light.wave.pair(steps, {
    color: '{color}',  ~ A ready name, or any color you like.
    fill: '{fill}',  ~ How the light lies in the wave.
    motion: '{motion}',  ~ How much it moves.
  })
  next.onclick = () => {}  ~ Normal buttons. What they do is yours.
</script>`,
  jsx: CODE`
import { WavePair } from "@/components/ui/light-wave"

<WavePair
  back="{a}"  ~ The words on the two buttons.
  next="{b}"
  color="{color}"  ~ A ready name, or any color you like.
  fill="{fill}"  ~ How the light lies in the wave.
  motion="{motion}"  ~ How much it moves.
  onBack={() => {}}
  onNext={() => {}}
/>`,
  can: [['disabled', 'On the first step there is no way back: put it on that button']],
  keys: [['Tab', 'The other button'], ['Enter or space', 'Presses it']], other: [['arrow', 'Arrows', 'when there is little room'], ['pages', 'Pages', 'when people jump to page 7']] },
icons: { say: 'Bare lines, never in a box. One is on, the others wait.', files: ['light', 'icons', 'parts'], react: 'light-parts',
  opt: { a: 'home', b: 'search', c: 'calendar', d: 'bell', active: '0', color: 'ice' }, words: [], pick: { a: 0, b: 0, c: 0, d: 0, active: [['0', 'the first'], ['1', 'the second'], ['2', 'the third'], ['3', 'the fourth']], color: COLORS },
  html: CODE`
<style>
  #go { justify-content: center; gap: 64px }  ~ How far apart they stand.
</style>
<div class="light-icons" id="go" aria-label="Go to">
  <button data-icon="{a}" aria-label="First"></button>  ~ Click the name for all icons.
  <button data-icon="{b}" aria-label="Second"></button>  ~ Give each one words: they are read aloud.
  <button data-icon="{c}" aria-label="Third"></button>
  <button data-icon="{d}" aria-label="Fourth"></button>
</div>

<script>
  Light.iconrow(go, {
    active: {active},  ~ Which one is on. 0 is the first one.
    color: '{color}',  ~ A ready name, or any color you like.
    onChange: i => {},  ~ Runs after every click. i = which one.
  })
</script>`,
  jsx: CODE`
import { LightIcons } from "@/components/ui/light-parts"

<LightIcons
  aria-label="Go to"
  items={[
    { name: "{a}", label: "First" },  ~ Click the name for all icons.
    { name: "{b}", label: "Second" },  ~ The label is read aloud.
    { name: "{c}", label: "Third" },
    { name: "{d}", label: "Fourth" },
  ]}
  defaultActive={{active}}  ~ Which one is on. 0 is the first one.
  color="{color}"  ~ A ready name, or any color you like.
  onActiveChange={(i) => {}}  ~ Runs after every click. i = which one.
  className="justify-center gap-16"  ~ How far apart they stand.
/>`,
  can: [["Light.icon(el, { name: 'bell' })", 'One icon alone, in a button or beside a word. It lights up softly when somebody points at it'], ['line: 1.4', 'Thinner or thicker lines for one icon']],
  keys: [['Left and right', 'The icon before, the icon after'], ['Tab', 'Into the row, and out of it again']], other: [['tabs', 'Tabs', 'when a word says it better than a picture'], ['arrow', 'Arrows', 'for one step back and one step on']] },
}); const all = Object.keys(window.Light.icons).map(n => [n, '']); for (const k of ['a', 'b', 'c', 'd']) window.PARTS.icons.pick[k] = all; })();
