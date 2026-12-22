# Northbound

Alumni network demo for Newton North High School (Tigers, orange and black).
Students find alumni, see who went to the colleges on their list, apply to
internships and shadow days, chat once both sides say yes, and post on a Q&A
board. Teachers approve alumni and posts.

Live site: https://gagmeliksetyan-creator.github.io/NorthBound-Alumni/

This is a student project, not an official school site, and it isn't connected
to any college it names. Everyone in it is made up. What you do in the demo is
saved only in your own browser.

## Run it

    python3 -m http.server 8080

then open http://localhost:8080. There is no build step.

## What's where

| File | What it does |
| --- | --- |
| `index.html` | Every screen: landing page, app, alum sign-up, teacher view |
| `css/site.css` | All of the styling, light and dark |
| `js/app.js` | Sample people and posts, and everything you can tap |
| `js/wall.js` | The felt pennants: cloth, light and shadow in WebGL 2 |
| `js/scroll.js` | What scrolling does: the pennant that travels down the page, the phone that plays "How it works", and smooth wheel scrolling on computers |
| `js/ad.js`, `css/ad.css` | The ad that plays on a first visit, and again from "Watch the ad" |
| `media` | The ad as a wide and a tall video, with their first and still pictures |
| `js/icons.js` | The one icon set |
| `vendor` | GSAP 3.15.1 and Lenis 1.3.32, unchanged |
| `img/logo.webp` | The logo in every header. `img/icon-*.png` is the same pennant for phones, `img/icon.svg` a simpler one for browser tabs |
| `img/people` | Portraits, all black and white and cropped to 4:5 |

To add a college pennant with its real colors, add a line to the list at the
top of `js/wall.js`.

If a browser has no WebGL 2, the pennants show as still pictures. If someone's
device asks for less motion, or they turn on "Less motion" in the app, nothing
moves. Phones and tablets keep their own scrolling.

## GitHub Pages

The site is served from `main` (Settings, Pages, Deploy from a branch, `main`,
`/ (root)`). The empty `.nojekyll` file tells Pages to serve the files as they
are.

## Credits

The portraits are stock photos from Unsplash. The people in them have nothing
to do with Northbound or Newton North.

- Maya Okafor: [Isaiah McClean](https://unsplash.com/photos/DrVJk1EaPSc)
- Daniel Reyes: [Gabriel Arancibia](https://unsplash.com/photos/wYvCXc-xUTg)
- Priya Nair: [Arnab De](https://unsplash.com/photos/WYwNK-zW7u4)
- Marcus Bell: [Veroll Sterling](https://unsplash.com/photos/AGlO2jlVE4c)
- Sofia Martinez: [Nolan Manning](https://unsplash.com/photos/Ll9YOG20UFI)
- Ethan Park: [Sean S](https://unsplash.com/photos/V16fvLUU35s)
- Hannah Goldberg: [Jake Nackos](https://unsplash.com/photos/IF9TK5Uy-KI)
- Jamal Thompson: [Divine Effiong](https://unsplash.com/photos/ZoaWz5lst00)
- Emily Chen: [oktavianus mulyadi](https://unsplash.com/photos/N6Pfi3d8duc)
- Lucas Ferreira: [Jorge Salvador](https://unsplash.com/photos/iGzHMzRZjRs)
- Grace O'Neill: [Michael Dam](https://unsplash.com/photos/mEZ3PoFGs_k)
- Aiden Walsh: [nrd](https://unsplash.com/photos/ZmmAnliy1d4)
- Zara Ahmed: [Brooke Balentine](https://unsplash.com/photos/xSEFkIAopxA)
- Noah Kim: [Hà Nguyễn](https://unsplash.com/photos/OFSQ6bHjFjs)
- Olivia Brooks: [Christina @ wocintechchat.com](https://unsplash.com/photos/kXmKqYOGA4Y)
- Ben Adler: [Nicholas Pinto](https://unsplash.com/photos/LFM0x6gpUA8)
- Isabella Rossi: [Alexander Aguero](https://unsplash.com/photos/EnppVuXbcCE)
- Tyler Nguyen: [Juan Encalada](https://unsplash.com/photos/WC7KIHo13Fc)
- Chloe Dubois: [Jorik Kleen](https://unsplash.com/photos/lNNHyRbmm0o)
- Kwame Asante: [Ryan Hoffman](https://unsplash.com/photos/Ft4p5E9HjTQ)
- Devon Clarke: [Marcos Paulo Prado](https://unsplash.com/photos/0pOlBhSsF80)
- Rachel Kim: [panitan punpuang](https://unsplash.com/photos/OuxJHYeUYpk)

The song in the ad is "Seven Nation Army" by The White Stripes. It isn't ours.

Type: League Gothic and Libre Franklin (SIL Open Font License). Icons: Phosphor
(MIT). Smooth scrolling: Lenis (MIT). The licenses are in `licenses/`. Scroll
animation: GSAP, free to use under its own [standard license](https://gsap.com/standard-license).
