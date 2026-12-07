// Sections rise gently into place as they enter view. Off entirely for reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll('.section h2, .section .sub, .hgrid .cell, .plan, .early, .guides li, .faq li, footer');
  items.forEach(el => el.classList.add('rise'));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  items.forEach(el => io.observe(el));
})();
