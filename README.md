# GTAIM6

An open-city 3D action game that runs in the browser (three.js).

## Play

Open `index.html` in a modern browser. It is one self-contained file.
(With GitHub Pages turned on for this repository it can also be played on a phone.)

## Build from source

The source is in `src/`. It needs Python 3 and Node.

```sh
python3 src/build.py   # writes index.html (the game) and src/game.out.js (the script alone)
cd src && node dup.js  # checks for duplicate names
```

`index.html` is build output: change the files in `src/` and run the build.

- `build.py` – the build, and the list of modules in the order they are joined
- `page.html` – the page: markup and base styles, with placeholders the build fills
- `vendor/three.min.js` – the bundled three.js (r180)
- `save.js`, `timing.js` – small helpers with tests in `tests/`
- `game.js` – core game
- `engine*.js`, `modules/*.js` – feature modules, joined in the order `build.py` lists
- `surf.js` – brick, stone, pavement and puddle shaders
- `art.js` – pictures
