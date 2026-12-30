/* ================================================================================
   INSTALL: the service worker keeps the game on the device (sw.js), so it opens from
   the home screen without a connection. Only on a real web address: a page opened
   from disk can't have one. A new version says so once it is ready
   ================================================================================ */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(e => console.warn('GTAIM6: offline play is off:', e && e.message));
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data && e.data.type === 'updated') banner('', 'A new version of the game is ready. Reload to play it.', '#3fe0c5', 6);
  });
}
