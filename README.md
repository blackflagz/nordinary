# Nordinary

A free UI library for websites and apps: buttons, tabs, sliders, menus, windows, tables, charts and more. One thin line runs through the whole page. Where something happens, like the tab you picked or the row you opened, the line bends and fills with soft dotted light.

![An ordinary page on the left, the same page with Nordinary on the right](docs/pic/website.webp)

It's plain HTML, CSS and JavaScript, with no dependencies and no build step. There's also a React version you install with shadcn. You get 32 components for apps and 14 website sections. Pick one of 9 ready colors or use any CSS color, on black pages or white ones.

The name is "ordinary" with an N in front. I started it because UI libraries all look alike, with the same gray rounded boxes.

| | |
|---|---|
| ![The parts](docs/pic/parts.webp) | ![A dashboard](docs/pic/dashboard.webp) |

## Try the demos

[Open the live demo](https://blackflagz.github.io/nordinary/) and drag the N.

- [Every part on its own page](https://blackflagz.github.io/nordinary/docs/), with code you can edit and copy
- [All the parts on one page](https://blackflagz.github.io/nordinary/demo/)
- [A dashboard](https://blackflagz.github.io/nordinary/demo/dashboard/) with a year of real shop orders
- [A sample website](https://blackflagz.github.io/nordinary/demo/website/) built from the 14 website sections

You can also clone or download the repo and open the same pages from your disk.

## Get started

Copy `src/` into your project. Here's a complete page with tabs:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tabs</title>
  <link rel="stylesheet" href="src/fonts.css">
  <link rel="stylesheet" href="src/light.css">
  <link rel="stylesheet" href="src/wave.css">
  <style>body { margin: 80px; background: #050505; color: #f4f5f6; font-family: "MAS Text", sans-serif }</style>
</head>
<body>
  <div class="light-wave-tabs" id="tabs" aria-label="Export">
    <button aria-controls="one">File</button>
    <button aria-controls="two">Columns</button>
  </div>
  <p id="one">One file with all orders</p>
  <p id="two">Date, country, item, price</p>

  <script src="src/light.js"></script>
  <script src="src/wave.js"></script>
  <script>Light.wave.tabs(document.getElementById('tabs'), { active: 0, color: 'ice' })</script>
</body>
</html>
```

`light.js` always loads first. After that, take only the files you need:

| File | What's inside | Needs |
|---|---|---|
| `light.js`, `light.css` | big button, light around a box, page background, loading, bar chart | |
| `wave.js`, `wave.css` | tabs, button group, dialog buttons, arrows, switch, slider, color picker | `light` |
| `parts.js`, `parts.css` | text input, select, dialog, toast | `light`, `icons.js` |
| `icons.js` | icons | `light` |
| `lines.js`, `lines.css` | checkbox, menu, search, tooltip, pagination, table | `light` |
| `rooms.js`, `rooms.css` | single choice, accordion, sidebar, popover, combobox | `light`, `wave`, `lines` |
| `chart.js` | line chart | `light`, `lines` |
| `list.js` | a list that scrolls through the light | `light`, `ribbons.js` |
| `site.js`, `site.css` | the 14 website sections | `light`, `wave`, `lines`, `rooms` |
| `fonts.css`, `fonts/` | the MAS fonts. Leave them out to keep your own font | |

Usage notes are at the top of each file, and `docs/` shows every part working.

## React and shadcn

```
npx shadcn@latest add https://raw.githubusercontent.com/blackflagz/nordinary/main/r/light.json
```

That adds every part. For a single part, like the tabs, use `light-wave.json` instead of `light.json`. More in [react/README.md](react/README.md). The React files are generated from `src/`, so please send changes there.

## Accessibility and fallbacks

Every part works with the keyboard. If a visitor has reduced motion turned on, the light stays still. You can also put `data-light-motion="off"` on any element to stop the motion inside it.

On a computer without a graphics chip, the light renders at lower resolution while it moves and sharpens when it stops. Without WebGL, every part falls back to a simpler version.

I've tested it in Chrome and Firefox on Windows, at desktop and phone sizes. I haven't tested it in Safari or on a real old phone yet.

## License

The code is [MIT](LICENSE).

The fonts, MAS Text and MAS Headline, were drawn for Nordinary. They're free to use, commercial work included. You can't use them for nudity, pornography, hatred, exploitation or fraud, and you can't sell the font files on their own. Read the full [font terms](font/MAS/LICENSE.txt).

The sample orders in the dashboard are real. They come from [Online Retail](https://doi.org/10.24432/C5BW33) by D. Chen, UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

[NOTICE.md](NOTICE.md) lists which license covers which file.

Made by Hamza Atabrour.
