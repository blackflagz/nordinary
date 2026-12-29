/* help pages: numbers and lists */
(() => { const { COLORS, CODE } = window.KIT, SHOP = 'The example: orders of one British online shop, December 2010 to November 2011. Online Retail, UCI, Chen (2015), CC BY 4.0.', C = window.COUNTRIES, one = c => `{ label: '${c.label.replace(/'/g, "\\'")}', value: ${Math.round(c.value)}, note: '${c.note}', series: [${c.series.map(Math.round).join(', ')}] }`, first = C.items[0]; Object.assign(window.PARTS, {
load: { say: 'A card that is its own progress. Its words turn dark in the light.', files: ['light'], react: 'light-loading', w: 520,
  opt: { a: 'Exporting orders', value: '0.64', color: 'ice' }, words: ['a'], pick: { value: [['0.2', 'just begun'], ['0.64', 'more than half'], ['1', 'done'], ['null', 'nobody knows how long']], color: COLORS },
  html: CODE`
<style>
  #card { height: 72px; border-radius: 14px;  ~ Any size, any corner.
    display: flex; align-items: center; padding: 0 22px }
</style>
<div id="card">
  <b data-ink>{a}</b>  ~ data-ink: dark on the light, pale beside it.
</div>

<script>
  const bar = Light.load(card, {
    value: {value},  ~ From 0 to 1. null = nobody knows.
    color: '{color}',  ~ A ready name, or any color you like.
  })
  // bar.set({ value: 0.8 })  ~ Tell it when there is news.
</script>`,
  jsx: CODE`
import { LightLoading } from "@/components/ui/light-loading"

<LightLoading
  value={{value}}  ~ From 0 to 1. null = nobody knows.
  color="{color}"  ~ A ready name, or any color you like.
  className="h-18 px-5"  ~ Any size.
>
  <b data-ink>{a}</b>  ~ data-ink: dark on the light, pale beside it.
</LightLoading>`,
  can: [['frame(value)', 'Runs with every step, to write the number beside it'], ['In React', 'At the end the card is a button: onClick starts the download']],
  other: [['toast', 'Short note', 'when it only takes a moment'], ['table', 'Table', 'it has its own way to show that rows are coming']] },
bars: { say: 'Up to twelve numbers. One is lit, a click lights another.', files: ['light'], react: 'light-bars', w: 720,
  opt: { on: '11', color: 'ice' }, words: [], pick: { on: [['0', 'December 2010'], ['5', 'May 2011'], ['11', 'November 2011'], ['-1', 'none']], color: COLORS },
  html: CODE`
<div id="year" aria-label="Sales by month" style="height: 190px"></div>  ~ Any size. The bars fill it.

<script>
  Light.bars(year, {
    values: [.53, .46, .35, .47, .35, .51,  ~ From 0 to 1. 1 is a full bar.
      .51, .47, .50, .71, .76, 1],
    on: {on},  ~ Which one is lit. 0 is the first one.
    color: '{color}',  ~ A ready name, or any color you like.
    labels: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May',  ~ Read aloud, one for each bar.
      'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    onChange: i => {},  ~ Runs after every click. i = which one.
  })
</script>`,
  jsx: CODE`
import { LightBars } from "@/components/ui/light-bars"

<LightBars
  aria-label="Sales by month"
  data={[
    { label: "Aug", value: 725606 },  ~ The highest number is a full bar.
    { label: "Sep", value: 1030501 },
    { label: "Oct", value: 1106687 },
    { label: "Nov", value: 1457747 },
  ]}
  color="{color}"  ~ A ready name, or any color you like.
  onActiveChange={(i) => {}}  ~ Runs after every click. i = which one.
/>`,
  can: [['One value', 'One lit row, for example the chosen row of a list'], ['Without onChange', 'Only to look at, nothing can be clicked'], ['--bars-reach: 34px', 'In css: names under the bars can be clicked too']],
  keys: [['Tab', 'The next bar'], ['Enter or space', 'Lights it']], other: [['chart', 'Line chart', 'for more than twelve numbers'], ['list', 'List', 'when names matter more than time']], source: SHOP },
list: { say: 'You read the row in the middle. The others run away above and below.', files: ['light', 'ribbons', 'list'], react: 'light-list', w: 1080,
  opt: { active: '3', color: 'ice', loop: 'true' }, words: [], pick: { active: [['0', C.items[0].label], ['1', C.items[1].label], ['3', C.items[3].label], ['7', C.items[7].label]], color: COLORS, loop: [['true', 'it has no end'], ['false', 'it stops at both ends']] },
  long: { year: ['…', first.series.slice(3).map(Math.round).join(', ')], items: [`… ${C.items.length - 1} more`, C.items.slice(1).map(one).join(',\n      ')], months: ['…', C.months.slice(1).map(m => `'${m}'`).join(', ')] },
  html: CODE`
<div id="sales" aria-label="Sales by country" style="height: 440px"></div>  ~ 420 px or more looks best.

<script>
  Light.list(sales, {
    items: [
      { label: '${first.label}', value: ${Math.round(first.value)}, note: '${first.note}',  ~ note = the words beside the open name.
        series: [${first.series.slice(0, 3).map(Math.round).join(', ')}, {*year}] },  ~ Its own twelve months, drawn as light.
      {*items},  ~ Copy takes them all.
    ],
    active: {active},  ~ Which one is open. 0 is the first one.
    loop: {loop},  ~ By itself from 15 rows.
    color: '{color}',  ~ A ready name, or any color you like.
    points: ['${C.months[0]}', {*months}],  ~ The names of the numbers in a series.
    format: n => '£' + Math.round(n).toLocaleString('en'),  ~ How a number is written.
    onChange: i => {},  ~ Runs when another row is open.
  })
</script>`,
  jsx: CODE`
import { LightList } from "@/components/ui/light-list"

<LightList
  aria-label="Sales by country"
  items={[
    { label: "${first.label}", value: ${Math.round(first.value)}, note: "${first.note}",  ~ note = the words beside the open name.
      series: [${first.series.slice(0, 3).map(Math.round).join(', ')}, {*year}] },  ~ Its own twelve months, drawn as light.
    {*items},  ~ Copy takes them all.
  ]}
  defaultActive={{active}}  ~ Which one is open. 0 is the first one.
  loop={{loop}}  ~ By itself from 15 rows.
  color="{color}"  ~ A ready name, or any color you like.
  points={["${C.months[0]}", {*months}]}  ~ The names of the numbers in a series.
  format={(n) => "£" + Math.round(n).toLocaleString("en")}  ~ How a number is written.
  onActiveChange={(i) => {}}  ~ Runs when another row is open.
  className="h-110"  ~ 420 px or more looks best.
/>`,
  can: [['text', 'Instead of the value: any words at the end of a row'], ["ticks: ['D', 'J', ...]", 'Short names under the open row'], ['onPick(i)', 'Somebody clicked one of its twelve numbers'], ['wheel: false', 'Leaves the wheel to the page. Dragging and clicking still work']],
  keys: [['Up and down', 'The row before, the row after'], ['Left and right', 'The number before, the number after'], ['Home and end', 'The first row, the last row']], other: [['table', 'Table', 'when people compare rows'], ['pick', 'Search and choose', 'when they know the name already']], source: SHOP },
table: { say: 'Rows are lines. Sort it, choose one, tick many.', files: ['light', 'lines'], react: 'light-lines', w: 860,
  opt: { ticks: 'true', color: 'ice' }, words: [], pick: { ticks: [['true', 'many can be ticked'], ['false', 'no tick boxes']], color: COLORS },
  html: CODE`
<div class="light-table" id="grid" aria-label="Sales"></div>

<script>
  const rows = [
    { name: 'Netherlands', orders: 90, sales: 272161 },
    { name: 'Ireland', orders: 272, sales: 264023 },
    { name: 'Germany', orders: 426, sales: 198546 },
    { name: 'France', orders: 365, sales: 178044 },
    { name: 'Australia', orders: 56, sales: 138171 },
  ]
  const table = Light.table(grid, {
    columns: [
      { key: 'name', label: 'Country', show: r => r.name, first: 1 },  ~ first: 1 = the first click sorts A to Z.
      { key: 'orders', label: 'Orders', show: r => r.orders, num: true },  ~ num: numbers stand right.
      { key: 'sales', label: 'Pounds', num: true, strong: true, bar: true,  ~ bar: its line gets thicker with it.
        show: r => r.sales.toLocaleString('en') },
    ],
    rows,
    ticks: {ticks},  ~ Tick boxes at the front.
    color: '{color}',  ~ A ready name, or any color you like.
    amount: r => r.sales,  ~ How thick the line of a row is.
    sort: { key: 'sales', dir: -1 },  ~ 1 = small ones first, -1 = big ones first.
    onSort: ({ key, dir }) => table.set({ rows: [...rows]
      .sort((a, b) => (a[key] < b[key] ? -dir : dir)) }),
    onPick: row => {},  ~ Runs when a row is chosen.
  })
</script>`,
  jsx: CODE`
import { LightTable } from "@/components/ui/light-lines"

const rows = [
  { name: "Netherlands", orders: 90, sales: 272161 },
  { name: "Ireland", orders: 272, sales: 264023 },
  { name: "Germany", orders: 426, sales: 198546 },
  { name: "France", orders: 365, sales: 178044 },
  { name: "Australia", orders: 56, sales: 138171 },
]

function Sales() {
  return (
    <LightTable
      aria-label="Sales"
      columns={[
        { key: "name", label: "Country", first: 1 },  ~ first: 1 = the first click sorts A to Z.
        { key: "orders", label: "Orders", num: true },  ~ num: numbers stand right.
        { key: "sales", label: "Pounds", num: true, bar: true },  ~ bar: its line gets thicker with it.
      ]}
      rows={rows}
      rowKey={(r) => r.name}  ~ A name for each row that never changes.
      ticks={{ticks}}  ~ Tick boxes at the front.
      color="{color}"  ~ A ready name, or any color you like.
      amount={(r) => r.sales}  ~ How thick the line of a row is.
      defaultSort={{ key: "sales", dir: -1 }}  ~ 1 = small ones first, -1 = big ones first.
      onPickedChange={(name, row) => {}}  ~ Runs when a row is chosen.
    />
  )
}`,
  can: [['A normal <table>', 'Write it yourself inside the div, and only the light is added'], ['loading: 6', 'Six quiet rows while the real ones are coming'], ['cut: true', 'On a column: long words are cut, a hint shows them whole'], ['pick: false', 'Rows cannot be chosen'], ['onEdge(1 or -1)', 'The keyboard goes past the last row: turn the page here']],
  keys: [['Up and down', 'The row before, the row after'], ['Space', 'Ticks the row'], ['Home and end', 'The first row, the last row']], other: [['list', 'List', 'when one row is read at a time'], ['pages', 'Pages', 'below it, when there are many rows'], ['side', 'Side panel', 'to open one row']], source: SHOP },
pages: { say: 'The line rises under the page you are on.', files: ['light', 'lines'], react: 'light-lines', w: 640,
  opt: { count: '24', page: '5', color: 'ice' }, words: [], pick: { count: [['5', 'all are shown'], ['24', 'gaps where there are too many'], ['120', 'a very long list']], page: [['0', 'the first page'], ['2', 'page 3'], ['4', 'page 5'], ['5', 'page 6']], color: COLORS },
  html: CODE`
<nav class="light-pages" id="turn" aria-label="Pages"></nav>

<script>
  Light.pages(turn, {
    count: {count},  ~ How many pages there are.
    page: {page},  ~ The one you are on. 0 is the first one.
    color: '{color}',  ~ A ready name, or any color you like.
    onChange: i => {},  ~ Runs after every click. i = which page.
  })
</script>`,
  jsx: CODE`
import { LightPages } from "@/components/ui/light-lines"

<LightPages
  aria-label="Pages"
  count={{count}}  ~ How many pages there are.
  defaultPage={{page}}  ~ The one you are on. 0 is the first one.
  color="{color}"  ~ A ready name, or any color you like.
  onPageChange={(i) => {}}  ~ Runs after every click. i = which page.
/>`,
  can: [["words: { before, after }", 'Its own words, for other languages'], ['set({ count: 8 })', 'When a filter leaves fewer pages']],
  keys: [['Tab', 'The next page number'], ['Enter or space', 'Goes there']], other: [['pair', 'Back and next', 'when nobody needs the numbers'], ['list', 'List', 'when people would rather scroll']] },
}); })();
