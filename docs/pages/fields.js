/* help pages: fields */
(() => { const { COLORS, CODE } = window.KIT, NAMES = window.COUNTRIES.items.map(c => c.label).sort(), rest = NAMES.slice(3), long = { rest: [`… ${rest.length} more`, rest.map(n => `'${n.replace(/'/g, "\\'")}'`).join(', ')] }; Object.assign(window.PARTS, {
input: { say: 'A line you write on. The light starts where you click.', files: ['light', 'parts'], react: 'light-parts', w: 420,
  opt: { a: 'Send it to', hint: 'name@company.com', wrong: 'This address has no @', color: 'ice' }, words: ['a', 'hint', 'wrong'], pick: { color: COLORS },
  html: CODE`
<label class="light-input" id="mail">
  <span>{a}</span>
  <input placeholder="{hint}">  ~ A normal field: every form knows it.
</label>

<script>
  Light.input(mail, {
    color: '{color}',  ~ A ready name, or any color you like.
    check: v => !v || v.includes('@') ? '' :  ~ Asked when somebody leaves the field.
      '{wrong}',  ~ What is wrong. It stands under the line.
  })
</script>`,
  jsx: CODE`
import { LightInput } from "@/components/ui/light-parts"

<LightInput
  label="{a}"
  placeholder="{hint}"
  color="{color}"  ~ A ready name, or any color you like.
  check={(v) => !v || v.includes("@") ? "" :  ~ Asked when somebody leaves the field.
    "{wrong}"}  ~ What is wrong. It stands under the line.
  onValueChange={(v) => {}}  ~ Runs with every letter.
/>`,
  can: [['<textarea>', 'Instead of the input: a field with more lines'], ["set({ error: '...' })", 'You found out later what is wrong, for example on the server'], ['disabled', 'On the input: pale, and nobody can write']],
  keys: [['Tab', 'The next field']], other: [['pick', 'Search and choose', 'when there is a list of right answers'], ['select', 'Choosing field', 'when there are only a few']] },
select: { say: 'One of a few, in a form.', files: ['light', 'icons', 'parts'], react: 'light-parts', w: 420,
  opt: { a: 'Format', b: 'Excel', c: 'Plain table', d: 'Document', color: 'ice' }, words: ['a', 'b', 'c', 'd'], pick: { color: COLORS },
  html: CODE`
<label class="light-select" id="format">
  <span>{a}</span>
  <select>  ~ A normal choice: every form knows it.
    <option data-note="xlsx">{b}</option>  ~ data-note = small words on the other side.
    <option data-note="csv">{c}</option>
    <option data-note="pdf">{d}</option>
  </select>
</label>

<script>
  Light.select(format, {
    color: '{color}',  ~ A ready name, or any color you like.
  })
  format.onchange = e => {}  ~ e.target.value = the one that is chosen.
</script>`,
  jsx: CODE`
import { LightSelect } from "@/components/ui/light-parts"

<LightSelect
  label="{a}"
  options={[
    { value: "xlsx", label: "{b}", note: "xlsx" },  ~ note = small words on the other side.
    { value: "csv", label: "{c}", note: "csv" },
    { value: "pdf", label: "{d}", note: "pdf" },
  ]}
  defaultValue="xlsx"  ~ Chosen from the start.
  color="{color}"  ~ A ready name, or any color you like.
  onValueChange={(value) => {}}  ~ Runs after every choice.
/>`,
  can: [['disabled', 'On the select: pale, and it does not open. On one option: seen, but nobody can take it']],
  keys: [['Up and down', 'Opens it, then the row before, the row after'], ['Letters', 'Jump to the row that begins with them'], ['Escape', 'Closes it']], other: [['pick', 'Search and choose', 'when the list is long'], ['choose', 'Choose one', 'when people should see all of them at once'], ['menu', 'Menu', 'when a click does something']] },
pick: { say: 'Type two letters, take one of many.', files: ['light', 'wave', 'lines', 'rooms'], react: 'light-rooms', w: 420, long,
  opt: { a: 'Country', hint: 'Type a name', value: 'Ireland', most: '6', color: 'ice' }, words: ['a', 'hint'], pick: { value: [['Ireland', ''], ['Germany', ''], ['Japan', '']], most: [['4', 'a short list'], ['6', 'as we use it'], ['8', 'a long one']], color: COLORS },
  html: CODE`
<label class="light-pick" id="country">
  <span>{a}</span>
  <input placeholder="{hint}">
</label>

<script>
  Light.pick(country, {
    items: ['${NAMES[0]}', '${NAMES[1]}', '${NAMES[2]}', {*rest}],  ~ All names. Copy takes them all.
    value: '{value}',  ~ Chosen from the start.
    most: {most},  ~ How many rows are seen at once.
    color: '{color}',  ~ A ready name, or any color you like.
    onChange: value => {},  ~ Runs after every choice.
  })
</script>`,
  jsx: CODE`
import { LightPick } from "@/components/ui/light-rooms"

<LightPick
  label="{a}"
  placeholder="{hint}"
  items={["${NAMES[0]}", "${NAMES[1]}", "${NAMES[2]}", {*rest}]}  ~ All names. Copy takes them all.
  defaultValue="{value}"  ~ Chosen from the start.
  most={{most}}  ~ How many rows are seen at once.
  color="{color}"  ~ A ready name, or any color you like.
  onValueChange={(value) => {}}  ~ Runs after every choice.
/>`,
  can: [["{ label, value, note }", 'Instead of a name: other words on the screen than in the form'], ["name: 'country'", 'For a form: the value is sent under this name']],
  keys: [['Letters', 'Fewer rows with every letter'], ['Up and down', 'The row before, the row after'], ['Enter', 'Takes the row'], ['Escape', 'Closes it, and the old name comes back']], other: [['select', 'Choosing field', 'when there are only a few'], ['search', 'Search', 'when it should find anything on the page']] },
search: { say: 'One line that finds anything. Ctrl K opens it.', files: ['light', 'lines'], react: 'light-lines', w: 420, long,
  opt: { hint: 'Find a country', group: 'Countries', color: 'ice' }, words: ['hint', 'group'], pick: { color: COLORS },
  html: CODE`
<label class="light-search" id="seek">
  <input placeholder="{hint}" aria-label="{hint}">
</label>

<script>
  const names = ['${NAMES[0]}', '${NAMES[1]}', '${NAMES[2]}', {*rest}]  ~ All names. Copy takes them all.
  const fits = (n, word) => n.toLowerCase().includes(word.toLowerCase())
  Light.search(seek, {
    color: '{color}',  ~ A ready name, or any color you like.
    find: word => [  ~ Asked with every letter. It answers in groups.
      { name: '{group}', items: names.filter(n => fits(n, word))
        .slice(0, 6).map(n => ({ label: n })) },  ~ note: '...' for small words beside it.
    ],
    onPick: item => {},  ~ Runs when one is taken.
  })
</script>`,
  jsx: CODE`
import { LightSearch } from "@/components/ui/light-lines"

<LightSearch
  aria-label="{hint}"
  placeholder="{hint}"
  color="{color}"  ~ A ready name, or any color you like.
  find={(word) => [  ~ Asked with every letter. It answers in groups.
    { name: "{group}", items: ["${NAMES[0]}", "${NAMES[1]}", "${NAMES[2]}", {*rest}]
      .filter((n) => n.toLowerCase().includes(word.toLowerCase()))
      .slice(0, 6).map((n) => ({ label: n })) },  ~ note: "..." for small words beside it.
  ]}
  onPick={(item) => {}}  ~ Runs when one is taken.
/>`,
  can: [["key: 'j'", 'Another letter for the keyboard, or null for none. On this page Ctrl K belongs to the search on the left'], ["words: { none: ... }", 'Its own words, for other languages']],
  keys: [['Ctrl K', 'Opens it from anywhere, on a Mac with the command key'], ['Up and down', 'The row before, the row after'], ['Enter', 'Takes the row'], ['Escape', 'Closes it']], other: [['pick', 'Search and choose', 'in a form, for one value'], ['table', 'Table', 'when people compare what they found']] },
}); })();
