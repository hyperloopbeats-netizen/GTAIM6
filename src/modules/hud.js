/* ---------- HUD cards: compass map, place name, mission card, stat icons, money card and a drive panel ---------- */
{
  const hudEl = document.querySelector('.hud');
  const div = (id, cls, ...kids) => { const d = document.createElement('div'); if (id) d.id = id; if (cls) d.className = cls; d.append(...kids); return d; };
  const svg = (path, cls) => `<svg class="${cls || 'ico'}" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const ICO = {
    hp: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    arm: '<path d="M12 3l7 3v5c0 5-3.2 8.2-7 10-3.8-1.8-7-5-7-10V6z"/>',
    focus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    stam: '<path d="M13 2L4 14h7l-1 8 10-13h-7z"/>',
    food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 1-3 4-3 7h3v11"/>',
    pin: '<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    fist: '<path d="M7 11V7.5a1.5 1.5 0 0 1 3 0V10M10 9.5V6.5a1.5 1.5 0 0 1 3 0V10M13 9.5V7a1.5 1.5 0 0 1 3 0v3M16 10V8.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7S6 18.5 6 15v-2.5a1.5 1.5 0 0 1 3 0"/>',
  };

  /* stats: one row each with an icon and a coloured name; stamina is its own bar now and hunger keeps its own row */
  const bars = $('bars'), all = [...bars.querySelectorAll('.bar')];
  const stamBar = all.find(b => !b.querySelector('i[id]')), barOf = id => $(id) && $(id).parentNode;
  const ROWS = [['hp', 'HP', '#ff5a6a', barOf('hp')], ['arm', 'ARMOR', '#4fb4ff', barOf('arm')], ['focus', 'FOCUS', '#b36bff', barOf('focus')], ['stam', 'STAMINA', '#5fdc7a', stamBar], ['food', 'HUNGER', '#ffb347', barOf('food')]];
  bars.textContent = ''; bars.classList.add('glass', 'cards');
  const rowOf = {};
  for (const [k, name, col, bar] of ROWS) {
    if (!bar) continue;
    const row = div('', 'stat'), label = document.createElement('span'); row.style.setProperty('--c', col);
    label.innerHTML = svg(ICO[k]) + name; row.append(label, bar); bars.append(row); rowOf[k] = row;
    const fill = bar.querySelector('i'); if (fill && k !== 'food') fill.style.background = col;
  }

  /* the minimap gets a ring with a north marker, the distance to the target and the name of the place below */
  const map = $('map'), nMark = div('mapN', '', 'N'), dist = div('mapDist', 'glass'), box = div('mapBox', ''), where = div('where', 'glass');
  const col = div('mapCol', '');
  map.replaceWith(col); box.append(map, nMark, dist); col.append(box, where);
  where.innerHTML = svg(ICO.pin) + '<b></b>';
  const EW = ['Coast Road', 'Harbor Street', 'Calder Avenue', 'Union Street', 'Market Street', 'Kingsway', 'Elm Street', 'Mill Road', 'Southgate Road'];
  const NS = ['Westside Drive', 'Pier Street', 'Bayview Avenue', 'Grant Street', 'Main Street', 'Lincoln Avenue', 'Hill Street', 'Ridge Road', 'Eastside Drive'];
  const placeName = (x, z) => {
    for (const v of venues) if (x >= v.x0 && x <= v.x1 && z >= v.z0 && z <= v.z1) return v.name;
    if (z < SEA_Z - 6) return 'Calder Bay';
    if (x > EDGE) return 'Calder Hills';
    if (x < -EDGE) return 'West Side';
    if (z > EDGE) return 'South Shore';
    if (z < -HALF) return 'Coast Road';
    const i = clamp(Math.round((z + HALF) / CELL), 0, N), j = clamp(Math.round((x + HALF) / CELL), 0, N);
    return Math.abs(z + HALF - i * CELL) <= Math.abs(x + HALF - j * CELL) ? EW[i] : NS[j];
  };
  const fmtDist = d => d < 1000 ? Math.max(10, Math.round(d / 10) * 10) + 'm' : (d / 1000).toFixed(1) + 'km';
  const goal = () => target() || (!M && save.mission < MISSIONS.length && !wanted && PLACES.garage) || null;

  /* money, time and weapon card: the weapon sits on its own row with a tile for its picture */
  const tr = $('tr'), gun = $('gunicon'), wrow = div('wpnRow', ''), tile = div('gunTile', '');
  tile.innerHTML = svg(ICO.fist, 'fist'); tile.append(gun); wrow.append($('wpn'), tile); tr.append(wrow);

  /* drive panel: speed, car health with the damage picture, and the gear */
  const speed = $('speed'), carHp = div('carHp', '', document.createElement('small'), dmgCv), gear = div('gear', '');
  const drive = div('drive', 'glass', speed, carHp, gear); hudEl.append(drive);
  speed.classList.remove('glass'); dmgCv.classList.remove('glass');

  /* touch: money card, pause and the side rail stack down the right side */
  if (TOUCH) {
    const rail = $('rail'), more = $('more'), pause = rail && rail.querySelector('[aria-label="PAUSE"]');
    const side = div('hudRight', '', tr), ctl = div('hudCtl', '');
    const top = div('ctlTop', ''), mute = $('mutebtn'); ctl.append(top);
    if (mute) top.append(mute);
    if (pause) { pause.classList.add('pauseBtn'); top.append(pause); }
    if (rail) ctl.append(rail); if (more) side.append(more);
    side.append(ctl); hudEl.append(side);
    const gauges = $('gauges'); if (gauges && !gauges.children.length) gauges.remove();
  }

  let whereT = 0, whereSig = '', speedSig = '', clockSig = '', objOut = '';
  const _updateHudC = updateHud;
  updateHud = dt => {
    _updateHudC(dt);
    /* north marker and target distance */
    const rot = camYaw - Math.PI;
    nMark.style.left = 50 + 50 * Math.sin(rot) + '%'; nMark.style.top = 50 - 50 * Math.cos(rot) + '%';
    const g = goal(), d = g ? Math.hypot(g.x - P.x, g.z - P.z) : 0, ds = g ? fmtDist(d) : '';
    if (dist.textContent !== ds) dist.textContent = ds; dist.style.display = ds ? '' : 'none';
    if ((whereT -= dt) <= 0) { whereT = .3; const n = (INNER.on && inner && inner.name) || placeName(P.x, P.z); if (n !== whereSig) { whereSig = n; where.lastChild.textContent = n; } }
    /* mission card: the button in brackets is highlighted */
    const ob = $('obj'); if (ob.innerHTML !== objOut) { ob.innerHTML = ob.innerHTML.replace(/\((CAR button|CAR|E|F)\)/g, (m, k) => `<em>(${k === 'CAR button' ? 'CAR' : k})</em>`); objOut = ob.innerHTML; }
    /* stats */
    if (rowOf.food) rowOf.food.style.display = save.hunger === 'off' ? 'none' : '';
    /* 12-hour clock, like the reference */
    const ck = $('clock'), t = ck.textContent;
    if (t !== clockSig && /^\d\d:\d\d$/.test(t)) { const h = +t.slice(0, 2), m = t.slice(3); clockSig = `${(h % 12) || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`; ck.textContent = clockSig; }
    tile.classList.toggle('bare', !P.weapon);
    /* drive panel */
    const c = P.car; drive.style.display = c ? '' : 'none';
    if (c) {
      const v = speedOf(c), kmh = Math.abs(v) * 3.6 | 0, pct = Math.max(0, c.hp / c.def.hp * 100) | 0;
      const gr = c.def.air ? 'ALT ' + Math.max(0, c.y | 0) : v < -.4 ? 'R' : Math.abs(v) < .4 && !keys.KeyW && !keys.ArrowUp && Math.hypot(stick.x, stick.y) < .2 ? 'N' : 'D';
      const sig = kmh + '|' + pct + '|' + gr;
      if (sig !== speedSig) {
        speedSig = sig; speed.innerHTML = `${kmh}<small>KM/H</small>`; carHp.firstChild.textContent = pct + '%';
        carHp.style.setProperty('--c', `hsl(${pct * 1.3} 75% 55%)`); gear.textContent = gr; gear.classList.toggle('alt', !!c.def.air);
      }
    } else speedSig = '';
  };
}
