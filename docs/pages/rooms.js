/* help pages: things that open */
(() => { const { COLORS, CODE } = window.KIT; Object.assign(window.PARTS, {
dialog: { say: 'It asks one thing, and everything else waits.', files: ['light', 'wave', 'parts'], react: 'light-parts', w: 420,
  opt: { go: 'Delete the file', a: 'Delete this file?', b: 'Delete', c: 'Keep it', color: 'neon' }, words: ['go', 'a', 'b', 'c'], pick: { color: COLORS },
  html: CODE`
<div class="light-wave-tabs is-actions" id="row">
  <button id="ask">{go}</button>  ~ Any button can open it.
</div>
<dialog class="light-dialog" id="sure">
  <h2>{a}</h2>
  <p>The file goes away for everyone. Your orders stay.</p>
  <div class="light-edge">  ~ The lower edge becomes the buttons.
    <button data-main data-close="yes">{b}</button>  ~ data-close shuts it and says which it was.
    <button data-close="" autofocus>{c}</button>  ~ autofocus: Enter takes the safe one.
  </div>
</dialog>

<script>
  Light.wave.actions(row)
  const box = Light.dialog(sure, {
    color: '{color}',  ~ The light of the main button.
    onClose: by => {},  ~ by = 'yes', or nothing when they kept it.
  })
  ask.onclick = () => box.open()
</script>`,
  jsx: CODE`
import { LightDialog } from "@/components/ui/light-parts"

function DeleteFile() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>{go}</button>  ~ Any button can open it.
      <LightDialog
        open={open}
        title="{a}"
        actions={[
          { label: "{b}", value: "yes", main: true },  ~ value = what onClose is told.
          { label: "{c}", autoFocus: true },  ~ autoFocus: Enter takes the safe one.
        ]}
        color="{color}"  ~ The light of the main button.
        onClose={(by) => setOpen(false)}  ~ by = "yes", or "" when they kept it.
      >
        The file goes away for everyone. Your orders stay.
      </LightDialog>
    </>
  )
}`,
  can: [['close(value)', 'Shuts it from your code'], ['A click beside it', 'Shuts it too, and nothing happens']],
  keys: [['Tab', 'The next button. The page behind cannot be reached'], ['Escape', 'Shuts it, and nothing happens']], other: [['toast', 'Short note', 'when nothing has to be decided'], ['side', 'Side panel', 'when people still need to see the page'], ['panel', 'Small panel', 'for a few settings']] },
toast: { say: 'It says what happened. The light is the time that is left.', files: ['light', 'wave', 'parts'], react: 'light-parts', w: 420,
  opt: { go: 'Show a note', a: 'Your file is on its way', b: 'Cancel', time: '6', color: 'ice' }, words: ['go', 'a', 'b'], pick: { time: [['4', 'short'], ['6', 'as we use it'], ['10', 'for more words']], color: COLORS },
  html: CODE`
<div class="light-wave-tabs is-actions" id="row">
  <button id="tell">{go}</button>
</div>

<script>
  Light.wave.actions(row)
  tell.onclick = () => Light.toast('{a}', {
    action: '{b}',  ~ One word to click. Without it: Close.
    time: {time},  ~ Seconds. It waits while the mouse is on it.
    color: '{color}',  ~ A ready name, or any color you like.
    onAction: () => {},  ~ Runs when that word is clicked.
  })
</script>`,
  jsx: CODE`
import { lightToast } from "@/components/ui/light-parts"

<button
  onClick={() =>
    lightToast("{a}", {
      action: "{b}",  ~ One word to click. Without it: Close.
      time: {time},  ~ Seconds. It waits while the mouse is on it.
      color: "{color}",  ~ A ready name, or any color you like.
      onAction: () => {},  ~ Runs when that word is clicked.
    })
  }
>
  {go}
</button>`,
  can: [['Two at once', 'They stand on top of each other, the newest below'], ['onClose: () => {}', 'Runs when it is gone, by itself or by a click']],
  keys: [['Tab', 'To the word in it. The time stops meanwhile'], ['Escape', 'Closes it']], other: [['dialog', 'Window', 'when people have to answer'], ['input', 'Writing field', 'for what is wrong with one field: it says so itself']] },
panel: { mid: 1, say: 'A few settings, hanging from their button.', files: ['light', 'wave', 'lines', 'rooms'], react: 'light-rooms', w: 420,
  opt: { a: 'Filter', b: 'Only big orders', c: 'Cancelled orders too', d: 'Show', e: 'Clear', color: 'ice' }, words: ['a', 'b', 'c', 'd', 'e'], pick: { color: COLORS },
  html: CODE`
<button id="filter" style="width: 272px">{a}</button>
<div id="settings" hidden>  ~ Anything can stand in it.
  <label class="light-check" id="big">
    <input type="checkbox" checked><span>{b}</span>
  </label>
  <label class="light-check" id="gone">
    <input type="checkbox"><span>{c}</span>
  </label>
  <div class="light-edge">  ~ Its last line becomes the buttons.
    <button data-main data-close="show">{d}</button>  ~ data-close shuts it and says which it was.
    <button data-close="">{e}</button>
  </div>
</div>

<script>
  Light.panel(filter, settings, {
    color: '{color}',  ~ A ready name, or any color you like.
    onClose: by => {},  ~ by = 'show', or nothing.
  })
  Light.check(big); Light.check(gone)
</script>`,
  jsx: CODE`
import { LightCheck } from "@/components/ui/light-lines"
import { LightPanel } from "@/components/ui/light-rooms"

<LightPanel
  label="{a}"
  actions={[  ~ Its last line becomes the buttons.
    { label: "{d}", value: "show", main: true },  ~ value = what onClose is told.
    { label: "{e}" },
  ]}
  color="{color}"  ~ A ready name, or any color you like.
  onClose={(by) => {}}  ~ by = "show", or "".
  className="w-[272px]"
>
  <LightCheck defaultChecked>{b}</LightCheck>  ~ Anything can stand in it.
  <LightCheck>{c}</LightCheck>
</LightPanel>`,
  can: [['Without .light-edge', 'A panel without buttons. A click beside it shuts it']],
  keys: [['Enter or space', 'Opens it'], ['Tab', 'Through everything in it'], ['Escape', 'Shuts it']], other: [['menu', 'Menu', 'when it holds only rows to click'], ['side', 'Side panel', 'when it needs more room'], ['dialog', 'Window', 'when everything else should wait']] },
side: { say: 'Click a row: its two lines part and become the panel.', files: ['light', 'wave', 'lines', 'rooms'], react: 'light-rooms',
  opt: { a: 'Export', b: 'Copy', color: 'ice' }, words: ['a', 'b'], pick: { color: COLORS },
  html: CODE`
<div class="light-table" id="countries" aria-label="Sales"></div>
<aside id="one" hidden aria-label="One country">
  <div class="light-side-in"><h3></h3><p></p></div>  ~ Anything can stand in it.
  <div class="light-edge">  ~ Its last line becomes the buttons.
    <button data-main>{a}</button>
    <button>{b}</button>
  </div>
</aside>

<script>
  const table = Light.table(countries, {
    columns: [
      { label: 'Country', show: r => r.name },
      { label: 'Orders', show: r => r.orders, num: true },
    ],
    rows: [
      { name: 'Netherlands', orders: 90, best: 'October' },
      { name: 'Ireland', orders: 272, best: 'September' },
      { name: 'Germany', orders: 426, best: 'October' },
      { name: 'France', orders: 365, best: 'November' },
    ],
  })
  Light.side(one, {
    table,  ~ A click on a row opens it.
    color: '{color}',  ~ A ready name, or any color you like.
    onOpen: row => {  ~ Fill it with what belongs to this row.
      one.querySelector('h3').textContent = row.name
      one.querySelector('p').textContent = 'Best month: ' + row.best
    },
  })
</script>`,
  jsx: CODE`
import { LightTable } from "@/components/ui/light-lines"
import { LightSide } from "@/components/ui/light-rooms"

const rows = [
  { name: "Netherlands", orders: 90, best: "October" },
  { name: "Ireland", orders: 272, best: "September" },
  { name: "Germany", orders: 426, best: "October" },
  { name: "France", orders: 365, best: "November" },
]

function Countries() {
  const [name, setName] = React.useState<string | null>(null)
  return (
    <>
      <LightTable
        id="countries"
        aria-label="Sales"
        columns={[
          { key: "name", label: "Country" },
          { key: "orders", label: "Orders", num: true },
        ]}
        rows={rows}
        rowKey={(r) => r.name}
        picked={name}
        onPickedChange={setName}
      />
      <LightSide
        aria-label="One country"
        table="countries"  ~ The id of the table. A click on a row opens it.
        color="{color}"  ~ A ready name, or any color you like.
        actions={[{ label: "{a}", main: true }, { label: "{b}" }]}  ~ Its last line becomes the buttons.
        onClosed={() => setName(null)}
      >
        <h3>{name}</h3>  ~ Anything can stand in it.
        <p>Best month: {rows.find((r) => r.name === name)?.best}</p>
      </LightSide>
    </>
  )
}`,
  can: [['open(button)', 'Without a table: the line under any button turns down and becomes the panel'], ['width: 480', 'A wider panel. On a phone it always takes the whole width'], ['beside: element', 'What makes room for it. Without it: the table']],
  keys: [['Up and down', 'Another row, the panel follows'], ['Escape', 'Shuts it, and you are back on the row']], other: [['fold', 'Opening section', 'when a few lines are enough'], ['dialog', 'Window', 'when people have to answer']], source: 'The example: orders of one British online shop, December 2010 to November 2011. Online Retail, UCI, Chen (2015), CC BY 4.0.' },
fold: { say: 'The line under the question steps down and lets the answer out.', files: ['light', 'wave', 'lines', 'rooms'], react: 'light-rooms', w: 560,
  opt: { a: 'Does it work on a phone?', b: 'Can I use my own color?', one: 'true', color: 'ice' }, words: ['a', 'b'], pick: { one: [['true', 'only one is open'], ['false', 'as many as you like']], color: COLORS },
  html: CODE`
<div class="light-fold" id="answers">
  <details open>  ~ open = open from the start.
    <summary>{a}</summary>
    <div><p>Yes. Everything can be reached with a thumb.</p></div>  ~ Anything can stand in the div.
  </details>
  <details>
    <summary>{b}</summary>
    <div><p>Yes, any color. Try it in the code below.</p></div>
  </details>
</div>

<script>
  Light.fold(answers, {
    one: {one},  ~ Only one is open at a time.
    color: '{color}',  ~ A ready name, or any color you like.
  })
</script>`,
  jsx: CODE`
import { LightFold } from "@/components/ui/light-rooms"

<LightFold
  one={{one}}  ~ Only one is open at a time.
  color="{color}"  ~ A ready name, or any color you like.
  items={[
    {
      title: "{a}",
      content: <p>Yes. Everything can be reached with a thumb.</p>,  ~ Anything can stand in it.
      open: true,  ~ Open from the start.
    },
    {
      title: "{b}",
      content: <p>Yes, any color. Try it in the code below.</p>,
    },
  ]}
/>`,
  can: [['Search in the browser', 'Ctrl F finds words in closed sections too, where the browser can do that'], ['onChange(i, open)', 'Runs after every click']],
  keys: [['Tab', 'The next question'], ['Enter or space', 'Opens it, shuts it']], other: [['tabs', 'Tabs', 'when one of them is always open'], ['side', 'Side panel', 'when there is much to read']] },
hints: { say: 'Rest on a word and it explains itself.', files: ['light', 'lines'], react: 'light-lines', w: 420,
  opt: { a: '12 months', b: 'December to November', c: 'Pounds', d: 'Without postage', color: 'ice' }, words: ['a', 'b', 'c', 'd'], pick: { color: COLORS },
  html: CODE`
<style>
  #facts { display: flex; justify-content: space-between; height: 44px;
    border-bottom: 1px solid #686d74 }  ~ The hint hangs from this line.
</style>
<div id="facts" data-line>  ~ data-line says: this one has the line.
  <span data-hint="{b}" tabindex="0">{a}</span>  ~ tabindex: for the keyboard.
  <span data-hint="{d}" tabindex="0">{c}</span>
</div>

<script>
  Light.hints(document, { color: '{color}' })  ~ Once for the whole page.
</script>`,
  jsx: CODE`
import { LightHints } from "@/components/ui/light-lines"

<div data-line className="flex h-11 justify-between border-b">  ~ The hint hangs from this line.
  <span data-hint="{b}" tabIndex={0}>{a}</span>  ~ tabIndex: for the keyboard.
  <span data-hint="{d}" tabIndex={0}>{c}</span>
</div>
<LightHints color="{color}" />  ~ Once for the whole page.`,
  can: [['data-cut', 'On a text that may be too long for its place: the hint shows all of it, only when it is cut'], ['No line near', 'The words come without one']],
  keys: [['Tab', 'To the next word, its hint opens'], ['Escape', 'Closes it']], other: [['fold', 'Opening section', 'for more than one line. A phone has no mouse to rest'], ['toast', 'Short note', 'for something that just happened']] },
}); })();
