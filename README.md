# GTAIM6

An open-city 3D action game that runs in the browser (three.js).

## Play

Open `index.html` in a modern browser. It is one self-contained file.
(With GitHub Pages turned on for this repository it can also be played on a phone.)

## Build from source

The source is in `src/`. It needs Python 3 and Node.

```sh
cd src
python3 patch.py      # writes saltline.html (the page body) and game.out.js
node dup.js           # checks for duplicate names; run from inside src/
```

`index.html` at the root is `saltline.html` wrapped in a normal HTML document.

- `orig.html` – base page and the bundled three.js
- `game.js` – core game
- `engine*.js` – feature modules, appended in order
- `surf.js` – brick, stone, pavement and puddle shaders
- `art.js`, `sprites_new.js` – pictures and sprites
