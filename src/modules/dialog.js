/* ================================================================================
   DIALOG: a question with buttons, answered by click, tap, Enter or Escape
   ================================================================================ */
const dialog = (() => {
  const box = document.createElement('div'); box.id = 'ask'; box.hidden = true;
  box.innerHTML = '<div class="card" role="dialog" aria-modal="true" aria-labelledby="askT"><h3 id="askT"></h3><p></p><div class="row"></div></div>';
  $('app').appendChild(box);
  let done = null;
  function close(v) { if (!done) return; box.hidden = true; const d = done; done = null; d(v); }
  /* while it is open the game sees no keys; Escape cancels */
  addEventListener('keydown', e => { if (!done) return; e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); close(null); } }, true);
  addEventListener('keyup', e => { if (done) e.stopImmediatePropagation(); }, true);
  box.addEventListener('pointerdown', e => { if (e.target === box) close(null); });
  return {
    get open() { return !!done; },
    /* buttons: [[label, value, style]], style is 'main' or 'danger'; resolves to the value, or null if dismissed */
    ask(title, text, buttons) {
      close(null); if (document.pointerLockElement) document.exitPointerLock();
      box.querySelector('h3').textContent = title; box.querySelector('p').innerHTML = text;
      const row = box.querySelector('.row'); row.innerHTML = '';
      for (const [label, value, style] of buttons) { const b = document.createElement('button'); b.textContent = label; if (style) b.className = style; b.onclick = () => close(value); row.appendChild(b); }
      box.hidden = false; (row.querySelector('.main,.danger') || row.lastChild).focus();
      return new Promise(r => done = r);
    },
  };
})();
/* yes or no; true only when the player picks the yes button */
const confirmBox = (title, text, yes, no = 'Cancel', style = 'main') => dialog.ask(title, text, [[no, false], [yes, true, style]]).then(v => v === true);
/* a button on the Settings tab of the pause screen: label() is shown, fn() runs on click, then the game saves */
const settingBtn = (label, fn) => { const b = menuBtn(label, fn); parked.appendChild(b); return b; };
