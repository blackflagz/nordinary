/* help pages: choices */
(() => { const { COLORS, MOTION, CODE } = window.KIT, FILL = [['flow', 'Light runs through it'], ['tide', 'Light rises in it'], ['solid', 'One even color']], YES = [['true', 'yes'], ['false', 'no']]; Object.assign(window.PARTS, {
toggle: { say: 'On or off, and it counts at once.', files: ['light', 'wave'], react: 'light-wave', w: 420,
  opt: { a: 'Cancelled orders', b: 'Prices without tax', color: 'ice', fill: 'flow', motion: 'bold' }, words: ['a', 'b'], pick: { color: COLORS, fill: FILL, motion: MOTION },
  html: CODE`
<label class="light-wave-toggle is-row" id="cancelled">  ~ is-row: words on one side, the switch on the other.
  <input type="checkbox" checked><span>{a}</span>  ~ A normal tick box: every form knows it.
</label>
<label class="light-wave-toggle is-row" id="tax">
  <input type="checkbox"><span>{b}</span>
</label>

<script>
  for (const one of [cancelled, tax]) Light.wave.toggle(one, {
    color: '{color}',  ~ A ready name, or any color you like.
    fill: '{fill}',  ~ How the light lies in the wave.
    motion: '{motion}',  ~ How much it moves.
  })
  tax.onchange = e => {}  ~ e.target.checked = on or off.
</script>`,
  jsx: CODE`
import { WaveToggle } from "@/components/ui/light-wave"

<WaveToggle
  className="is-row"  ~ Words on one side, the switch on the other.
  defaultChecked
  color="{color}"  ~ A ready name, or any color you like.
  fill="{fill}"  ~ How the light lies in the wave.
  motion="{motion}"  ~ How much it moves.
  onCheckedChange={(on) => {}}  ~ Runs after every click. on = true or false.
>
  {a}
</WaveToggle>`,
  can: [['Without is-row', 'The words stand right beside the switch'], ['disabled', 'On the input: pale, and it does not move']],
  keys: [['Space', 'Switches it']], other: [['check', 'Tick box', 'in a form that is sent with a button'], ['tabs', 'Tabs', 'when both sides have a name: day and night']] },
slider: { say: 'Somewhere between two numbers.', files: ['light', 'wave'], react: 'light-wave', w: 480,
  opt: { a: 'Volume', value: '64', sound: 'true', color: 'ice', fill: 'flow', motion: 'bold' }, words: ['a'], pick: { value: [['0', 'nothing'], ['25', 'a quarter'], ['64', 'more than half'], ['100', 'all of it']], sound: [['true', 'with a speaker that mutes'], ['false', 'only the wave']], color: COLORS, fill: FILL, motion: MOTION },
  html: CODE`
<div class="light-wave-slider" id="volume">
  <label for="level">{a}</label>
  <input id="level" type="range" min="0" max="100" value="{value}">  ~ A normal range: from, to, and where it is.
</div>

<script>
  Light.wave.slider(volume, {
    sound: {sound},  ~ The speaker on its left.
    color: '{color}',  ~ A ready name, or any color you like.
    fill: '{fill}',  ~ How the light lies in the wave.
    motion: '{motion}',  ~ How much it moves.
    format: n => n + ' %',  ~ How the number is written.
  })
  level.oninput = () => {}  ~ level.value = the number now.
</script>`,
  jsx: CODE`
import { WaveSlider } from "@/components/ui/light-wave"

<WaveSlider
  label="{a}"
  min={0}
  max={100}
  defaultValue={{value}}
  sound={{sound}}  ~ The speaker on its left.
  color="{color}"  ~ A ready name, or any color you like.
  fill="{fill}"  ~ How the light lies in the wave.
  motion="{motion}"  ~ How much it moves.
  format={(n) => n + " %"}  ~ How the number is written.
  onValueChange={(n) => {}}  ~ Runs while it moves.
/>`,
  can: [['step="100"', 'On the input: bigger steps'], ['disabled', 'On the input: pale, and it does not move']],
  keys: [['Left and right', 'One step'], ['Page up and page down', 'Ten steps'], ['Home and end', 'The smallest, the biggest']], other: [['input', 'Writing field', 'when the exact number matters'], ['choose', 'Choose one', 'when there are only three sizes']] },
colors: { say: 'A few good colors, and any other one.', files: ['light', 'wave'], react: 'light-wave', w: 620,
  opt: { value: 'argon', own: 'true', motion: 'bold' }, words: [], pick: { value: COLORS.slice(0, 5), own: [['true', 'the last place is any color'], ['false', 'only these']], motion: MOTION },
  html: CODE`
<div class="light-wave-colors" id="paint" aria-label="Color"></div>

<script>
  Light.wave.colors(paint, {
    colors: ['ice', 'cobalt', 'argon', 'hydrogen', 'neon'],  ~ Ready names, or any colors you like.
    value: '{value}',  ~ The one that is chosen.
    own: {own},  ~ A place where people mix their own.
    motion: '{motion}',  ~ How much it moves.
    onChange: color => {},  ~ Runs after every choice.
  })
</script>`,
  jsx: CODE`
import { WaveColors } from "@/components/ui/light-wave"

<WaveColors
  aria-label="Color"
  colors={["ice", "cobalt", "argon", "hydrogen", "neon"]}  ~ Ready names, or any colors you like.
  defaultValue="{value}"  ~ The one that is chosen.
  own={{own}}  ~ A place where people mix their own.
  motion="{motion}"  ~ How much it moves.
  onValueChange={(color) => {}}  ~ Runs after every choice.
/>`,
  can: [["names: { '#1d174a': 'Night' }", 'Names for your own colors, read aloud']],
  extra: [['The nine ready colors', COLORS.slice(0, 9).map(([n, w]) => [n, w])]],
  keys: [['Left and right', 'The color before, the color after'], ['Enter', 'On the last place: opens the color window']], other: [['tabs', 'Tabs', 'when the choice has names instead of colors']] },
choose: { say: 'One of a few, each with a line that explains it.', files: ['light', 'wave', 'lines', 'rooms'], react: 'light-rooms', w: 420,
  opt: { a: 'Every order', b: 'Only this month', c: 'Only what I ticked', color: 'ice' }, words: ['a', 'b', 'c'], pick: { color: COLORS },
  html: CODE`
<fieldset class="light-choose" id="what" aria-label="Orders">
  <label><input type="radio" name="what" value="all">  ~ Normal choices, for any form.
    <span>{a}</span><small>The whole year in one file</small></label>  ~ small = the words that explain it.
  <label><input type="radio" name="what" value="month" checked>  ~ checked = chosen from the start.
    <span>{b}</span><small>November 2011</small></label>
  <label><input type="radio" name="what" value="some">
    <span>{c}</span><small>Ireland and Germany</small></label>
</fieldset>

<script>
  Light.choose(what, {
    color: '{color}',  ~ A ready name, or any color you like.
    onChange: value => {},  ~ Runs after every choice.
  })
</script>`,
  jsx: CODE`
import { LightChoose } from "@/components/ui/light-rooms"

<LightChoose
  aria-label="Orders"
  options={[
    { value: "all", label: "{a}", note: "The whole year in one file" },  ~ note = the words that explain it.
    { value: "month", label: "{b}", note: "November 2011" },
    { value: "some", label: "{c}", note: "Ireland and Germany" },
  ]}
  defaultValue="month"  ~ Chosen from the start.
  color="{color}"  ~ A ready name, or any color you like.
  onValueChange={(value) => {}}  ~ Runs after every choice.
/>`,
  can: [['disabled', 'On one input: this choice is not there today'], ['<legend>', 'A title above the choices']],
  keys: [['Up and down', 'The choice before, the choice after'], ['Tab', 'Into the group, and out of it again']], other: [['tabs', 'Tabs', 'when one word is enough'], ['select', 'Choosing field', 'when there are more than five'], ['check', 'Tick box', 'when more than one can be chosen']] },
check: { say: 'Yes or no, for as many as you like.', files: ['light', 'lines'], react: 'light-lines', w: 420,
  opt: { a: 'All countries', b: 'Ireland', c: 'Germany', some: 'true', color: 'ice' }, words: ['a', 'b', 'c'], pick: { some: [['true', 'only a part is chosen'], ['false', 'a normal tick']], color: COLORS },
  html: CODE`
<label class="light-check" id="all">
  <input type="checkbox"><span>{a}</span>  ~ A normal tick box: every form knows it.
</label>
<label class="light-check" id="ireland">
  <input type="checkbox" checked><span>{b}</span>  ~ checked = ticked from the start.
</label>
<label class="light-check" id="germany">
  <input type="checkbox"><span>{c}</span>
</label>

<script>
  Light.check(all, { some: {some}, color: '{color}' })  ~ some: only a part of the others is chosen.
  Light.check(ireland, { color: '{color}' })
  Light.check(germany, { color: '{color}' })
  germany.onchange = e => {}  ~ e.target.checked = ticked or not.
</script>`,
  jsx: CODE`
import { LightCheck } from "@/components/ui/light-lines"

<LightCheck
  some={{some}}  ~ Only a part of the others is chosen.
  color="{color}"  ~ A ready name, or any color you like.
  onCheckedChange={(on) => {}}  ~ Runs after every click.
>
  {a}
</LightCheck>
<LightCheck defaultChecked color="{color}">{b}</LightCheck>  ~ Ticked from the start.
<LightCheck color="{color}">{c}</LightCheck>`,
  can: [['disabled', 'On the input: pale, and it cannot be ticked']],
  keys: [['Space', 'Ticks it']], other: [['toggle', 'Switch', 'when it counts at once, without a button'], ['choose', 'Choose one', 'when only one is allowed']] },
menu: { mid: 1, say: 'It hangs from the line under its button.', files: ['light', 'lines'], react: 'light-lines', w: 260,
  opt: { a: 'This file', b: 'Rename', c: 'Make a copy', d: 'Delete', color: 'ice', last: 'neon' }, words: ['a', 'b', 'c', 'd'], pick: { color: COLORS, last: COLORS },
  html: CODE`
<button id="file" style="width: 220px">{a}</button>

<script>
  Light.menu(file, {
    color: '{color}',  ~ A ready name, or any color you like.
    items: [
      { label: '{b}', do: () => {} },  ~ do = what happens after the click.
      { label: '{c}', note: 'Ctrl D' },  ~ note = small words on the other side.
      { label: '{d}', color: '{last}' },  ~ A color of its own. Red for delete.
    ],
  })
</script>`,
  jsx: CODE`
import { LightMenu } from "@/components/ui/light-lines"

<LightMenu
  items={[
    { label: "{b}", onSelect: () => {} },  ~ onSelect = what happens after the click.
    { label: "{c}", note: "Ctrl D" },  ~ note = small words on the other side.
    { label: "{d}", color: "{last}" },  ~ A color of its own. Red for delete.
  ]}
  color="{color}"  ~ A ready name, or any color you like.
  style={{ width: 220 }}
>
  {a}
</LightMenu>`,
  can: [["value: 'may'", 'The menu becomes a choice: one is taken, and onChange(value) says which'], ['off: true', 'One row that cannot be clicked today'], ['items: () => [...]', 'A function: the rows are asked for every time it opens']],
  keys: [['Down', 'Opens it, then the next row'], ['Letters', 'Jump to the row that begins with them'], ['Escape', 'Closes it']], other: [['actions', 'Buttons in a row', 'when there are two or three things to do'], ['select', 'Choosing field', 'in a form'], ['panel', 'Small panel', 'when it holds more than rows']] },
}); })();
