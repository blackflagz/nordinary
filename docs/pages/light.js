/* help pages: light alone, and the whole website */
(() => { const { COLORS, CODE } = window.KIT, MOVE = [['breathe', 'In and out, slowly'], ['still', 'Stays as it is'], ['ripple', 'Rings run outwards'], ['flow', 'Drifts to one side'], ['sheen', 'A gleam passes by'], ['follow', 'Goes where the mouse is']], SPEED = [['0.5', 'slower'], ['1', 'one breath in 6 seconds'], ['2', 'faster']], DOT = [['2.4', 'fine'], ['3.2', 'as we use it'], ['5', 'coarse']]; Object.assign(window.PARTS, {
aura: { room: 250, say: 'For the one box a page is about. It lights up when you go there.', files: ['light'], react: 'light-aura', w: 560,
  opt: { hint: 'Ask anything', color: 'ice', rest: 'silver', motion: 'breathe', speed: '1', dot: '3.2' }, words: ['hint'], pick: { color: COLORS, rest: COLORS, motion: MOVE, speed: SPEED, dot: DOT },
  html: CODE`
<style>
  #ask { padding: 22px 26px; border-radius: 18px }  ~ Any size, any corner.
  #ask input { all: unset; width: 100% }
</style>
<div id="ask">  ~ Anything can stand in it.
  <input placeholder="{hint}" aria-label="Your question">
</div>

<script>
  Light.aura(ask, {
    color: '{color}',  ~ The light when somebody goes there.
    rest: '{rest}',  ~ The light while it waits.
    motion: '{motion}',  ~ How the light moves.
    speed: {speed},  ~ 1 is one calm breath in about 6 seconds.
    dot: {dot},  ~ Size of the dots, in pixels.
  })
</script>`,
  jsx: CODE`
import { LightAura } from "@/components/ui/light-aura"

<LightAura
  color="{color}"  ~ The light when somebody goes there.
  rest="{rest}"  ~ The light while it waits.
  motion="{motion}"  ~ How the light moves.
  speed={{speed}}  ~ 1 is one calm breath in about 6 seconds.
  dot={{dot}}  ~ Size of the dots, in pixels.
  className="rounded-2xl px-6 py-5"  ~ Any size, any corner.
>
  <input placeholder="{hint}" aria-label="Your question" />  ~ Anything can stand in it.
</LightAura>`,
  can: [['hold(true)', 'Keeps it lit, for example while an answer is being written'], ['--light-line', 'In css: another color for the thin line around it']],
  other: [['input', 'Writing field', 'for every other field: a line is enough'], ['field', 'Light behind a section', 'when the whole section should glow']] },
field: { full: 1, say: 'Light that rises behind a whole section.', files: ['light'], react: 'light-background',
  opt: { a: 'Good evening.', color: 'ice', motion: 'breathe', speed: '1', dot: '3.2' }, words: ['a'], pick: { color: COLORS, motion: MOVE, speed: SPEED, dot: DOT },
  html: CODE`
<style>
  #hero { height: 380px; padding: 56px min(60px, 6vw) }  ~ Any size. The light fits itself in.
  #hero h2 { margin: 0; font: 700 44px var(--light-text) }  ~ Keep words at the top, the light is below.
</style>
<section id="hero">
  <h2>{a}</h2>
</section>

<script>
  Light.field(hero, {
    color: '{color}',  ~ A ready name, or any color you like.
    motion: '{motion}',  ~ How the light moves.
    speed: {speed},  ~ 1 is one calm breath in about 6 seconds.
    dot: {dot},  ~ Size of the dots, in pixels.
  })
</script>`,
  jsx: CODE`
import { LightBackground } from "@/components/ui/light-background"

<LightBackground
  color="{color}"  ~ A ready name, or any color you like.
  motion="{motion}"  ~ How the light moves.
  speed={{speed}}  ~ 1 is one calm breath in about 6 seconds.
  dot={{dot}}  ~ Size of the dots, in pixels.
  className="h-96 p-14"  ~ Any size. The light fits itself in.
>
  <h2 className="text-5xl font-bold">{a}</h2>  ~ Keep words at the top, the light is below.
</LightBackground>`,
  can: [['One in a window', 'Two lights that big at the same time are too much']],
  other: [['aura', 'Light around a box', 'when only one box should glow'], ['site', 'Whole website', 'when the whole page should belong together']] },
site: { page: 1, full: 1, say: 'Fourteen pieces on one line. The line finds its own way.', files: ['light', 'wave', 'lines', 'rooms', 'site'], react: 'light-site',
  opt: { name: 'Your name', word: 'one line', a: 'becomes your', b: 'whole website.', go: 'Get started', color: 'ice' }, words: ['name', 'word', 'a', 'b', 'go'], pick: { color: COLORS },
  html: CODE`
<style>
  html { font: 18px/1.5 var(--light-text) }  ~ The size of everything on the page.
</style>
<main id="page">  ~ Take the pieces you like, in any order.
  <header class="site-top">
    <b>{name}</b><a href="#start">Start</a><a href="#foot">Contact</a>
    <button type="button">Menu</button>  ~ On a phone it holds the links.
  </header>
  <section class="site-word"><h1>{word}</h1></section>  ~ One word or two, as wide as the page.
  <section class="site-say" id="start">
    <div class="site-words">
      <h2>{a}<br>{b}</h2>
      <p>Write plain HTML. The line does the rest.</p>
    </div>
    <a class="site-go" href="#foot"><span>{go}</span></a>  ~ The button is a piece of the line.
  </section>
  <footer class="site-foot" id="foot">
    <div><b>{name}</b>Made with one line.</div>
  </footer>
</main>

<script>
  Light.site(page, { color: '{color}' })  ~ One call for the whole page.
</script>`,
  jsx: CODE`
import {
  LightSite, LightSiteTop, LightSiteWord,
  LightSiteSay, LightSiteFoot,
} from "@/components/ui/light-site"

<LightSite color="{color}">  ~ Take the pieces you like, in any order.
  <LightSiteTop
    name="{name}"
    links={[
      { label: "Start", href: "#start" },
      { label: "Contact", href: "#foot" },
    ]}
  />
  <LightSiteWord>{word}</LightSiteWord>  ~ One word or two, as wide as the page.
  <LightSiteSay
    id="start"
    title={["{a}", "{b}"]}  ~ It only breaks between the two.
    text="Write plain HTML. The line does the rest."
    go={{ label: "{go}", href: "#foot" }}  ~ The button is a piece of the line.
  />
  <LightSiteFoot id="foot" name="{name}" text="Made with one line." />
</LightSite>`,
  extra: [['The fourteen pieces, and the class each one has', [['site-top', 'The bar above, with your name and the links'], ['site-word', 'One word, as wide as the page'], ['site-say', 'A headline, a few words, and the one button'], ['site-names', 'Names that pass by, and wait when somebody points at them'], ['site-show', 'Pictures of what you made, with a choice beside them'], ['site-numbers', 'A few big numbers'], ['site-steps', 'Steps. The line is the stairs'], ['site-plans', 'Prices. The wave stands higher when it costs more'], ['site-lists', 'What is in each plan'], ['site-quotes', 'What people say, one at a time'], ['site-ask', 'Questions that open'], ['site-join', 'One field, and a button that wakes up when the address is complete'], ['site-color', 'Lets visitors change the color of the page'], ['site-foot', 'The end']]]],
  can: [['data-wait', 'On main: the page is shown when the line is drawn'], ['onColor(color)', 'Somebody took another color from the color piece']],
  other: [['field', 'Light behind a section', 'when you have a website already'], ['tabs', 'Tabs', 'for a tool that people work in all day']] },
}); })();
