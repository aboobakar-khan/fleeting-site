// The small card in the corner opens the launch video in a modal, where it plays with sound.
(() => {
  const open = document.getElementById('openVideo'), theatre = document.getElementById('theatre'), video = document.getElementById('launch');
  if (!open || !theatre.showModal) return;
  open.addEventListener('click', () => { theatre.showModal(); video.currentTime = 0; video.play().catch(() => {}); });
  theatre.querySelector('.close').addEventListener('click', () => theatre.close());
  // A click on the darkened page, outside the frame, closes it too. Escape does by itself.
  theatre.addEventListener('click', e => { if (e.target === theatre) theatre.close(); });
  theatre.addEventListener('close', () => video.pause());
})();
