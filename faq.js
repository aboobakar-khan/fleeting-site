// One answer open at a time.
(() => {
  const rows = [...document.querySelectorAll('.faq li')];
  rows.forEach(row => row.querySelector('button').addEventListener('click', () => {
    const open = !row.classList.contains('open');
    for (const other of rows) {
      other.classList.toggle('open', other === row && open);
      other.querySelector('button').setAttribute('aria-expanded', other === row && open);
    }
  }));
})();
