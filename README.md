# Northbound

Alumni network demo for Newton North High School (Tigers, orange and black).
Students find alumni, see who went to the colleges on their list, apply to
internships and shadow days, chat once both sides say yes, and post on a Q&A
board; teachers approve alumni and posts.

Live site: https://gagmeliksetyan-creator.github.io/NorthBound-Alumni/

Moved from the Claude artifact "Northbound alumni demo"
(version 1797703485-faef, sha256 90ceafd7…7188). Everything is in `index.html`;
demo state is kept in the browser's localStorage.

## Run it

    python3 -m http.server 8080

then open http://localhost:8080. (Opening index.html directly also works.)


## GitHub Pages

The site is served straight from `index.html` on `main` (Settings, Pages,
Deploy from a branch, `main`, `/ (root)`). The empty `.nojekyll` file tells
Pages to serve the files as they are, without a Jekyll build.
