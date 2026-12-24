# Northbound

Alumni network demo for Newton North High School (Tigers, orange and black).
Students find alumni, see who went to the colleges on their list, apply to
internships and shadow days, chat once both sides say yes, and post on a Q&A
board. Teachers approve alumni and posts.

Live site: https://gagmeliksetyan-creator.github.io/NorthBound-Alumni/

This is a student project, not an official school site, and it isn't connected
to any college it names. Everyone in it is made up. What you do in the demo is
saved only in your own browser.

There are two parts. The front page is the demo: a tour with sample people. `app/`
is the working version, where a student, an alum and a teacher really reach each
other. It runs in practice mode, also with made-up people, until the school says
yes and someone follows [`firebase/GO-LIVE.md`](firebase/GO-LIVE.md).

- Try it: https://gagmeliksetyan-creator.github.io/NorthBound-Alumni/app/
- Three phones side by side, for showing someone:
  https://gagmeliksetyan-creator.github.io/NorthBound-Alumni/app/show.html
- What it would keep about people:
  https://gagmeliksetyan-creator.github.io/NorthBound-Alumni/app/privacy.html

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
| `js/scroll.js` | The pennant that travels down the page, and the phone that plays "How it works" when you reach it |
| `js/ad.js`, `css/ad.css` | The ad that plays on a first visit, and again from "Watch the ad" |
| `media` | The ad as a wide and a tall video, with their first and still pictures |
| `js/icons.js` | The one icon set |
| `app` | The working version. `config.js` turns it on, `js/app.js` runs the screens, `js/actions.js` is everything a person can do, `js/practice.js` and `js/live.js` are the two places it can save to |
| `app/show.html` | Three phones side by side, for presenting |
| `app/privacy.html` | What Northbound keeps, and who can see it |
| `firebase` | For the real thing: who can see and do what (`firestore.rules`), the emails (`emails.gs`), how to switch it on (`GO-LIVE.md`), and the tests |
| `vendor` | GSAP 3.15.1, unchanged, and Google's Firebase library 13.5.1 packed into one file from `firebase/sdk.js` |
| `img/logo.webp` | The logo in every header. `img/icon-*.png` is the same pennant for phones, `img/icon.svg` a simpler one for browser tabs |
| `img/people` | Portraits, all black and white and cropped to 4:5 |

To add a college pennant with its real colors, add a line to the list at the
top of `js/wall.js`.

If a browser has no WebGL 2, the pennants show as still pictures. If someone's
device asks for less motion, or they turn on "Less motion" in the app, nothing
moves. The scrolling is always the browser's own.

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
(MIT). Sign-in and database library: Firebase (Apache 2.0). The licenses are in `licenses/`. Animation: GSAP, free to use under its own [standard license](https://gsap.com/standard-license).
